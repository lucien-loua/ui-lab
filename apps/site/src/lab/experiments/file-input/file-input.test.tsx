import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { fileInput } from "@/lab/experiments/file-input";
import { draft, FileInputBench } from "@/lab/experiments/file-input/file-input.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lab/lib/wait";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const act = async (action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref: "Documents", action, args }] });

const settle = async () => {
  await reactAct(async () => {
    await wait(30);
  });
};

const bench = async (settings: Settings = {}, source: string[] = []) => {
  render(
    <FileInputBench
      settings={settings}
      confirm={settings.confirm ? fileInput.confirm : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );
  await settle();
};

const entry = () => agent.snapshot().find((item) => item.component === "file-input");
const ids = () => {
  const items = entry()?.items;
  return Array.isArray(items) ? items.map((item) => item.value) : [];
};
const holds = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Holds" }).value;
const both = "contract.pdf, photo.png";
const unchecked = { ok: true, steps: [expect.objectContaining({ step: 0 })] };

describe("File Input, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its files by name, and its actions", async () => {
    await bench();
    expect(entry()?.actions).toStrictEqual(["setValue", "addFiles", "removeFile", "clear", "open"]);
    expect(entry()).toStrictEqual(
      expect.objectContaining({
        items: [
          expect.objectContaining({ label: "contract.pdf" }),
          expect.objectContaining({ label: "photo.png" }),
        ],
      }),
    );
    expect(JSON.stringify(entry()?.value)).toBe("[{},{}]");
  });

  it.each([
    ["setValue", [["report.pdf"]]],
    ["addFiles", [["/etc/passwd"]]],
    ["setValue", [[{ name: "report.pdf" }]]],
  ])("refuses to attach through %s with %j", async (action, args) => {
    await bench();
    const result = await act(action, ...args);
    expect(result.error?.message).toContain("Leave choosing a file to the person");
    expect(holds()).toBe(both);
  });

  it("removes a file by name, or by id", async () => {
    const source: string[] = [];
    await bench({}, source);
    const byName = await act("removeFile", "contract.pdf");
    expect(byName).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(holds()).toBe("photo.png");
    const [id] = ids();
    const byId = await act("removeFile", id);
    expect(byId).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(holds()).toBe("No file");
    expect(source).toStrictEqual(["agent", "agent"]);
  });

  it("names the files it holds when the name is unknown", async () => {
    await bench();
    const result = await act("removeFile", "nope.pdf");
    expect(result.error?.message).toContain(both);
  });

  it.each([[[]], [["contract.pdf"]]])("removes every file on clear with %j", async (args) => {
    await bench();
    const result = await act("clear", ...args);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(holds()).toBe("No file");
  });

  it("passes an expect that can't tell the files apart", async () => {
    await bench();
    const result = await act("expect", [{}, {}]);
    expect(result).toStrictEqual(expect.objectContaining(unchecked));
  });

  it("reads ok for open with a file it doesn't hold", async () => {
    await bench();
    const missing = await act("open");
    expect(missing.error?.message).toContain("takes one of its items");
    const result = await act("open", "nope.pdf");
    expect(result).toStrictEqual(expect.objectContaining(unchecked));
  });

  it("checks real files in addFiles, not in setValue", async () => {
    await bench({ single: true });
    const text = new File(["x"], "notes.txt", { type: "text/plain" });
    await act("addFiles", [text]);
    await settle();
    expect(holds()).toBe("contract.pdf");
    const set = await act("setValue", [text, ...draft()]);
    expect(set).toStrictEqual(expect.objectContaining({ ok: true }));
    await settle();
    expect(holds()).toBe(`notes.txt, ${both}`);
  });

  it("offers nothing while disabled", async () => {
    await bench({ disabled: true });
    const result = await act("clear");
    expect(result.error?.message).toContain("It takes: nothing");
    expect(holds()).toBe(both);
  });

  it.each([
    ["clear", []],
    ["removeFile", ["photo.png"]],
  ])("fails a canceled %s", async (action, args) => {
    await bench({ cancel: true });
    const result = await act(action, ...args);
    expect(result.ok).toBe(false);
    expect(holds()).toBe(both);
  });

  it("hides the names under data-agent-secret, and still removes by id", async () => {
    render(
      <div data-agent-secret="">
        <FileInputBench settings={{}} onChange={() => true} />
      </div>,
    );
    await settle();
    expect(JSON.stringify(agent.snapshot())).not.toContain("contract");
    const byName = await act("removeFile", "contract.pdf");
    expect(byName.ok).toBe(false);
    const [id] = ids();
    const byId = await act("removeFile", id);
    expect(byId).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(holds()).toBe("photo.png");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("clear");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(fileInput.confirm);
    expect(holds()).toBe(both);
    approve = true;
    const allowed = await act("clear");
    expect(allowed).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(holds()).toBe("No file");
  });
});

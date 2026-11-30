import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { waterfall } from "@/lab/experiments/waterfall";
import { WaterfallBench } from "@/lab/experiments/waterfall/waterfall.bench";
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

const settle = async () => {
  await reactAct(async () => {
    await wait(30);
  });
};

const act = async (action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref: "Build steps", action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <WaterfallBench
      settings={settings}
      confirm={settings.confirm ? waterfall.confirm : undefined}
      onChange={(details) => {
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

const entry = () => agent.snapshot().find((item) => item.component === "waterfall");
const labels = () => {
  const items = entry()?.items;
  return Array.isArray(items) ? items.map((item) => item.label) : [];
};
const rows = () => screen.getAllByRole("rowheader").map((header) => header.textContent);
const selected = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Selected" }).value;
const done = { ok: true };
const nothing = { ok: true, steps: [expect.objectContaining({ result: false })] };

describe("Waterfall, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its actions", async () => {
    await bench();
    expect(entry()).toStrictEqual(
      expect.objectContaining({
        label: "Build steps",
        actions: ["setValue", "setExpanded", "expand", "collapse", "expandAll", "collapseAll"],
        value: null,
        expanded: ["build"],
      }),
    );
  });

  it("reads every span's times, collapsed ones too", async () => {
    await bench();
    expect(labels()).toContain("types, starts at 320 ms, lasts 240 ms");
    expect(rows()).toStrictEqual(["build", "install", "compile", "deploy"]);
  });

  it("reads names alone without agentLabel", async () => {
    await bench({ namesOnly: true });
    expect(labels()).toStrictEqual(["build", "install", "compile", "types", "deploy"]);
  });

  it.each(["compile", "types"])("selects %s", async (value) => {
    await bench();
    const result = await act("setValue", value);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(selected()).toBe(value);
  });

  it.each(["lint", 3, ["build"]])("fails a selection of %j", async (value) => {
    await bench();
    const result = await act("setValue", value);
    expect(result.ok).toBe(false);
    expect(selected()).toBe("Nothing");
  });

  it("opens and closes spans", async () => {
    await bench();
    await act("expand", "compile");
    expect(rows()).toContain("types");
    await act("collapse", "build");
    expect(rows()).toStrictEqual(["build", "deploy"]);
    await act("expandAll");
    expect(rows()).toStrictEqual(["build", "install", "compile", "types", "deploy"]);
  });

  it.each(["deploy", "lint"])("does nothing to expand %s", async (value) => {
    await bench();
    const result = await act("expand", value);
    expect(result).toStrictEqual(expect.objectContaining(nothing));
  });

  it.each([
    ["compile", false],
    ["build", true],
  ])("keeps the rows for setExpanded sent as the text %s", async (value, ok) => {
    await bench();
    const result = await act("setExpanded", value);
    expect(result.ok).toBe(ok);
    expect(entry()?.expanded).toStrictEqual(["build"]);
  });

  it.each([[["lint"]], [["deploy"]]])(
    "fails setExpanded with %j and keeps the rows",
    async (value) => {
      await bench();
      const result = await act("setExpanded", value);
      expect(result.ok).toBe(false);
      expect(entry()?.expanded).toStrictEqual(["build"]);
    },
  );

  it("fails or does nothing when the app cancels", async () => {
    await bench({ cancel: true });
    const set = await act("setValue", "compile");
    expect(set.ok).toBe(false);
    const expanded = await act("expand", "compile");
    expect(expanded).toStrictEqual(expect.objectContaining(nothing));
    expect(rows()).not.toContain("types");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("expandAll");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(waterfall.confirm);
    approve = true;
    const allowed = await act("expandAll");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });

  it("keeps listing the spans under data-agent-secret", async () => {
    render(
      <div data-agent-secret="">
        <WaterfallBench settings={{}} onChange={() => true} />
      </div>,
    );
    await settle();
    expect(entry()?.expanded).toBe("[redacted]");
    expect(labels()).toHaveLength(5);
  });
});

import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { resizable } from "@/lab/experiments/resizable";
import { ResizableBench } from "@/lab/experiments/resizable/resizable.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lib/wait";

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
  const result = await agent.act({ steps: [{ ref: "Workspace", action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <ResizableBench
      settings={settings}
      confirm={settings.confirm ? resizable.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "resizable");
const layout = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Layout" }).value;
const done = { ok: true };
const nothing = { ok: true, steps: [expect.objectContaining({ result: false })] };

describe("Resizable, as an agent sees it", () => {
  // jsdom lays nothing out, and a size in pixels needs one: two panels share 384 px.
  beforeEach(() => {
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ width: 192, height: 79 }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its layout and its actions, and no handle", async () => {
    await bench();
    expect(entry()).toStrictEqual(
      expect.objectContaining({
        label: "Workspace",
        actions: ["setLayout", "collapse", "expand"],
        layout: [35, 65],
      }),
    );
    expect(JSON.stringify(agent.snapshot())).not.toContain("Resize files");
  });

  it.each([[[45, 55]], ["45,55"]])("takes %j as a layout", async (value) => {
    await bench();
    const result = await act("setLayout", value);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(layout()).toBe("45 / 55");
  });

  it.each([
    [[90, 10], "50 / 50"],
    [[5, 95], "0 / 100"],
  ])("moves toward %j, then fails", async (value, taken) => {
    await bench();
    const result = await act("setLayout", value);
    expect(result.error?.message).toContain("took");
    expect(layout()).toBe(taken);
  });

  it("reads ok for sizes that aren't numbers, and shares the space", async () => {
    await bench();
    const result = await act("setLayout", ["wide", "narrow"]);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(layout()).toBe("50 / 50");
  });

  it.each([null, [40], [30, 30, 40]])("fails %j and keeps the layout", async (value) => {
    await bench();
    const result = await act("setLayout", value);
    expect(result.ok).toBe(false);
    expect(layout()).toBe("35 / 65");
  });

  it.each(["files", 0])("collapses and expands the panel %j", async (panel) => {
    await bench();
    await act("collapse", panel);
    expect(layout()).toBe("0 / 100");
    await act("expand", panel);
    expect(layout()).toBe("35 / 65");
  });

  it.each(["editor", "nope", 9])("does nothing to collapse %j", async (panel) => {
    await bench();
    const result = await act("collapse", panel);
    expect(result).toStrictEqual(expect.objectContaining(nothing));
    expect(layout()).toBe("35 / 65");
  });

  it("lists a collapsed panel's button as disabled", async () => {
    await bench();
    await act("collapse", "files");
    const button = agent.snapshot().find((item) => item.label === "New file");
    expect(button).toStrictEqual(expect.objectContaining({ actions: [], disabled: true }));
  });

  it("keeps the open files panel at 112 px or more", async () => {
    await bench();
    await act("setLayout", [20, 80]);
    expect(layout()).toBe("29 / 71");
  });

  it("offers nothing while disabled", async () => {
    await bench({ disabled: true });
    const result = await act("setLayout", [45, 55]);
    expect(result.error?.message).toContain("It takes: nothing");
    expect(layout()).toBe("35 / 65");
  });

  it("keeps an agent from moving a disabled handle", async () => {
    await bench({ lockedHandle: true });
    const set = await act("setLayout", [45, 55]);
    expect(set.ok).toBe(false);
    const collapsed = await act("collapse", "files");
    expect(collapsed).toStrictEqual(expect.objectContaining(nothing));
    expect(layout()).toBe("35 / 65");
  });

  it("keeps the layout when the app cancels", async () => {
    await bench({ cancel: true });
    const set = await act("setLayout", [45, 55]);
    expect(set.ok).toBe(false);
    const collapsed = await act("collapse", "files");
    expect(collapsed).toStrictEqual(expect.objectContaining(nothing));
    expect(layout()).toBe("35 / 65");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("setLayout", [45, 55]);
    expect(refused.ok).toBe(false);
    expect(asked).toContain(resizable.confirm);
    expect(layout()).toBe("35 / 65");
    approve = true;
    const allowed = await act("setLayout", [45, 55]);
    expect(allowed).toStrictEqual(expect.objectContaining(done));
    expect(layout()).toBe("45 / 55");
  });

  it("redacts the layout under data-agent-secret", async () => {
    render(
      <div data-agent-secret="">
        <ResizableBench settings={{}} onChange={() => true} />
      </div>,
    );
    await settle();
    expect(entry()?.layout).toBe("[redacted]");
    const result = await act("setLayout", [90, 10]);
    expect(result).toStrictEqual(expect.objectContaining(done));
  });
});

import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { toolbar } from "@/lab/experiments/toolbar";
import { ToolbarBench } from "@/lab/experiments/toolbar/toolbar.bench";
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

const act = async (ref: string, action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref, action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <ToolbarBench
      settings={settings}
      confirm={settings.confirm ? toolbar.confirm : undefined}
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

const last = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last action" }).value;
const listed = (label: string) => agent.snapshot().find((item) => item.label === label);
const done = { ok: true };

describe("Toolbar, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it.each([
    ["Formatting", "toolbar", ["press"]],
    ["Find", "input", ["setValue", "clear"]],
    ["Help", "button", ["press"]],
    ["Bold", "toggle", ["setPressed"]],
    ["Alignment", "toggle", ["setValue", "toggle"]],
  ])("lists %s as a %s", async (label, component, actions) => {
    await bench();
    expect(listed(label)).toStrictEqual(expect.objectContaining({ component, actions }));
  });

  it.each(["Undo", "Redo", "Help"])("presses %s by its name", async (name) => {
    await bench();
    const result = await act(name, "press");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(last()).toBe(name);
  });

  it("presses a button through the toolbar", async () => {
    await bench();
    const result = await act("Formatting", "press", "Redo");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(last()).toBe("Redo");
  });

  it("turns a toggle on and picks an alignment", async () => {
    await bench();
    await act("Bold", "setPressed", true);
    expect(last()).toBe("Bold on");
    await act("Alignment", "setValue", ["right"]);
    expect(last()).toBe("Align right");
  });

  it("writes in the field", async () => {
    await bench();
    const result = await act("Find", "setValue", "title");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(last()).toBe("Find title");
  });

  it.each([
    [3, "3"],
    [null, ""],
    [{}, ""],
  ])("reads ok for %j in the field, which then holds %j", async (value, held) => {
    await bench();
    const result = await act("Find", "setValue", value);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Find" }).value).toBe(held);
  });

  it.each(["a".repeat(21), true, ["a"]])("refuses %j in the field", async (value) => {
    await bench();
    const result = await act("Find", "setValue", value);
    expect(result.ok).toBe(false);
    expect(last()).toBe("Nothing yet");
  });

  it("keeps a disabled group, and nothing else, from being used", async () => {
    await bench({ groupDisabled: true });
    const undo = await act("Undo", "press");
    expect(undo.ok).toBe(false);
    expect(last()).toBe("Nothing yet");
    await act("Help", "press");
    expect(last()).toBe("Help");
  });

  it.each([
    ["Undo", "press", []],
    ["Help", "press", []],
    ["Find", "setValue", ["x"]],
    ["Bold", "setPressed", [true]],
  ])("refuses %s %s in a disabled toolbar", async (ref, action, args) => {
    await bench({ disabled: true });
    const result = await act(ref, action, ...args);
    expect(result.ok).toBe(false);
    expect(last()).toBe("Nothing yet");
  });

  it.each([
    ["Find", "setValue", ["x"]],
    ["Bold", "setPressed", [true]],
    ["Alignment", "setValue", [["right"]]],
  ])("fails a canceled %s %s", async (ref, action, args) => {
    await bench({ cancel: true });
    const result = await act(ref, action, ...args);
    expect(result.ok).toBe(false);
    expect(last()).toBe("Nothing yet");
  });

  it.each([
    ["Undo", "press", []],
    ["Help", "press", []],
    ["Find", "setValue", ["x"]],
  ])("waits for approval for %s %s", async (ref, action, args) => {
    await bench({ confirm: true });
    const refused = await act(ref, action, ...args);
    expect(refused.ok).toBe(false);
    expect(asked).toContain(toolbar.confirm);
    expect(last()).toBe("Nothing yet");
    approve = true;
    const allowed = await act(ref, action, ...args);
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { tooltip } from "@/lab/experiments/tooltip";
import { TooltipBench } from "@/lab/experiments/tooltip/tooltip.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const add = "Add to library";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <TooltipBench
      settings={settings}
      confirm={settings.confirm ? tooltip.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "tooltip");
const library = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Library" }).value;

describe("Tooltip, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is a tooltip named by its trigger, closed, with setOpen and press and no text yet", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([add, "Library"]);
    expect(entry()?.actions).toStrictEqual(["setOpen", "press"]);
    expect(entry()).toStrictEqual(expect.objectContaining({ open: false }));
    expect(entry()?.text).toBeUndefined();
  });

  it("opens, shows its text to the agent, and closes", async () => {
    const source: string[] = [];
    bench({}, source);
    const opened = await act({ ref: add, action: "setOpen", args: [true] });
    expect(opened.open?.[0]).toStrictEqual(expect.objectContaining({ open: true, text: [add] }));
    expect(entry()?.text).toStrictEqual([add]);
    await act({ ref: add, action: "setOpen", args: [false] });
    expect(entry()).toStrictEqual(expect.objectContaining({ open: false }));
    expect(source).toStrictEqual(["agent", "agent"]);
  });

  it("takes only true or false for setOpen", async () => {
    bench();
    const result = await act({ ref: add, action: "setOpen", args: ["yes"] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("takes true or false");
  });

  it("presses the button it names, and has no other button to press", async () => {
    bench();
    const pressed = await act({ ref: add, action: "press" });
    expect(pressed).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(library()).toBe("Saved");
    const other = await act({ ref: add, action: "press", args: ["x"] });
    expect(other.error?.message).toContain('No button "x"');
    expect(other.error?.message).toContain("Buttons: none.");
  });

  it("refuses a press on a button marked aria-disabled, and still opens its explanation", async () => {
    bench({ blocked: true });
    const pressed = await act({ ref: add, action: "press" });
    expect(pressed.error?.message).toContain('"Add to library"');
    expect(pressed.error?.message).toContain("is disabled now");
    const opened = await act({ ref: add, action: "setOpen", args: [true] });
    expect(opened.open?.[0]?.text).toStrictEqual(["Sign in to save to your library"]);
    expect(library()).toBe("Not saved");
  });

  it("doesn't read the shortcut, which the trigger announces with aria-keyshortcuts", async () => {
    bench({ shortcut: true });
    await act({ ref: add, action: "setOpen", args: [true] });
    expect(entry()?.text).toStrictEqual([add]);
    expect(screen.getByRole("button", { name: add }).getAttribute("aria-keyshortcuts")).toBe(
      "Control+Shift+L",
    );
  });

  it.each([
    ["setOpen", [true]],
    ["open", []],
    ["toggle", []],
  ])("keeps a disabled tooltip closed on %s, and its button working", async (action, args) => {
    const source: string[] = [];
    bench({ quiet: true }, source);
    const opened = await act({ ref: add, action, args });
    expect(opened.ok).toBe(false);
    expect(entry()).toStrictEqual(expect.objectContaining({ open: false }));
    expect(source).toStrictEqual([]);
    const pressed = await act({ ref: add, action: "press" });
    expect(pressed).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(library()).toBe("Saved");
  });

  it("closes when the agent presses the button, so setOpen can open it again", async () => {
    bench();
    await act({ ref: add, action: "setOpen", args: [true] });
    await act({ ref: add, action: "press" });
    expect(entry()).toStrictEqual(expect.objectContaining({ open: false }));
    const again = await act({ ref: add, action: "setOpen", args: [true] });
    expect(again.steps[0]?.changes).toStrictEqual([
      expect.objectContaining({ key: "open", value: true }),
    ]);
  });

  it("fails and stays closed when the app cancels the agent's opening", async () => {
    bench({ cancel: true });
    const result = await act({ ref: add, action: "setOpen", args: [true] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(entry()).toStrictEqual(expect.objectContaining({ open: false }));
  });

  it("waits for a person before the button saves", async () => {
    bench({ confirm: true });
    const unasked = await act({ ref: add, action: "press" });
    expect(asked).toContain(tooltip.confirm);
    expect({ ok: unasked.ok, library: library() }).toStrictEqual({
      ok: false,
      library: "Not saved",
    });
    approve = true;
    const approved = await act({ ref: add, action: "press" });
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(library()).toBe("Saved");
  });
});

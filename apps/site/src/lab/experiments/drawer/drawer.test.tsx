import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { drawer } from "@/lab/experiments/drawer";
import { DrawerBench } from "@/lab/experiments/drawer/drawer.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const example = (label: string) => {
  const found = drawer.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) {
    throw new Error(`No act() example "${label}"`);
  }
  return { steps: found.steps };
};
const step = (ref: string, action: string, ...args: unknown[]) => ({
  steps: [{ ref, action, args }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <DrawerBench
      settings={settings}
      confirm={settings.confirm ? drawer.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "drawer");
const isOpen = () => screen.queryByRole("dialog") !== null;

describe("Drawer, as an agent sees it", () => {
  afterEach(() => {
    approve = false;
    asked.length = 0;
  });

  it("is one component with setOpen, setSnapPoint and press, named by its trigger", () => {
    bench();
    expect(agent.snapshot().map((item) => item.label)).toStrictEqual([
      "Search",
      "Price limit",
      "Filters",
    ]);
    expect(entry()).toMatchObject({
      actions: ["setOpen", "setSnapPoint", "press"],
      open: false,
      snapPoint: null,
    });
  });

  it("opens by its name, which the title repeats", async () => {
    bench();
    const result = await agent.act(example("Open it"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(isOpen()).toBe(true);
  });

  it("once open, is named by its title and lists its text, buttons and field", async () => {
    bench();
    const result = await agent.act(example("Open it"));
    expect(result.open?.[0]).toMatchObject({
      label: "Filters",
      snapPoint: "content",
      text: ["Filters", "Narrow down the lamps you see.", "Max price"],
      buttons: ["Cancel", "Apply"],
    });
    expect(result.appeared?.map((item) => item.label)).toContain("Max price");
  });

  it("sets a price and applies it in one call, and the app reads the return value", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(example("Set a price and apply"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Price limit" }).value).toBe(
      "$80",
    );
    expect(source).toStrictEqual(["agent", "agent"]);
  });

  it("refuses a price that isn't a number", async () => {
    bench();
    await agent.act(example("Open it"));
    const result = await agent.act(step("Max price", "setValue", "cheap"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("takes a number");
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Max price" }).value).toBe("120");
  });

  it("snaps from a closed drawer in one call, with the settings the example asks for", async () => {
    const found = drawer.examples.find((item) => item.label === "Snap to all");
    if (!found || !("steps" in found)) {
      throw new Error("No act() example");
    }
    bench(found.settings);
    const result = await agent.act({ steps: found.steps });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.snapPoint).toBe(1);
  });

  it("moves to a snap point with setSnapPoint, and lists the handle as a button", async () => {
    bench({ snapPoints: true });
    await agent.act(example("Open it"));
    const result = await agent.act(example("Snap to all"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.snapPoint).toBe(1);
    expect(entry()?.buttons).toContain("Resize filters");
  });

  it.fails("refuses a snap point that isn't in snapPoints", async () => {
    // ui-sdk takes 0.75 and reports it, though the sheet doesn't move.
    bench({ snapPoints: true });
    await agent.act(example("Open it"));
    await agent.act(example("Snap to all"));
    const result = await agent.act(example("Snap to 0.75"));
    expect(result.ok).toBe(false);
    expect(entry()?.snapPoint).toBe(1);
  });

  it("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await agent.act(example("Open it"));
    const result = await agent.act(example("Close it"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
  });

  it("stays closed when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await agent.act(example("Open it"));
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it("asks before each step under data-agent-confirm", async () => {
    bench({ confirm: true });
    let result = await agent.act(step("Filters", "setOpen", true));
    expect(asked).toContain(drawer.confirm);
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
    approve = true;
    result = await agent.act(step("Filters", "setOpen", true));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(isOpen()).toBe(true);
  });
});

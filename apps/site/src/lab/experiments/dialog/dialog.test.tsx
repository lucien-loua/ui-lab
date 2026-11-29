import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { dialog } from "@/lab/experiments/dialog";
import { DialogBench } from "@/lab/experiments/dialog/dialog.bench";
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
  const found = dialog.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) {
    throw new Error(`No act() example "${label}"`);
  }
  return { steps: found.steps };
};
const setOpen = (ref: string, open: boolean) => ({
  steps: [{ ref, action: "setOpen", args: [open] }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <DialogBench
      settings={settings}
      confirm={settings.confirm ? dialog.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "dialog");
const isOpen = () => screen.queryByRole("dialog") !== null;

describe("Dialog, as an agent sees it", () => {
  afterEach(() => {
    approve = false;
    asked.length = 0;
  });

  it("is one component with setOpen and press, beside the field behind it", () => {
    bench();
    const labels = agent.snapshot().map((item) => item.label);
    expect(labels).toStrictEqual(["Team", "Current name", "Edit profile"]);
    expect(entry()?.actions).toStrictEqual(["setOpen", "press"]);
    expect(entry()?.open).toBe(false);
  });

  it.each(["Edit profile", "dialog"])("opens by the ref %s while closed", async (ref) => {
    bench();
    await expect(agent.act(setOpen(ref, true))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(isOpen()).toBe(true);
  });

  it("once open, is named by its title and lists its text, buttons and field", async () => {
    bench();
    const result = await agent.act(setOpen("Edit profile", true));
    expect(result.open?.[0]).toMatchObject({
      label: "Edit profile",
      text: ["Edit profile", "Change how your name appears to your team.", "Display name"],
      buttons: ["Cancel", "Save", "Close"],
    });
    expect(result.appeared?.map((item) => item.label)).toContain("Display name");
  });

  it("keeps one name before and after it opens", async () => {
    bench();
    const result = await agent.act(example("Rename and save"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.steps.map((item) => item.step)).toStrictEqual([0, 1, 2, 3]);
  });

  it("renames and saves in one call, and the app reads the return value", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(example("Rename and save"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
    expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Current name" }).value).toBe(
      "Grace Hopper",
    );
    expect(source).toStrictEqual(["agent", "agent"]);
  });

  it("presses a button in a closed dialog by opening it first", async () => {
    bench();
    const result = await agent.act(example("Press Save while closed"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    const ref = entry()?.ref;
    expect(result.steps[0].result).toBe(
      `Pressed "Save", after opening ${ref}. ${ref} is closed now.`,
    );
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
  });

  it("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await agent.act(setOpen("Edit profile", true));
    const result = await agent.act(example("Close it"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
  });

  it("stays closed when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await agent.act(example("Open it"));
    expect(isOpen()).toBe(false);
    expect(result.ok).toBe(false);
  });

  it("asks before each step under data-agent-confirm", async () => {
    bench({ confirm: true });
    let result = await agent.act(example("Open it"));
    expect(asked).toContain(dialog.confirm);
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
    approve = true;
    result = await agent.act(example("Open it"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(isOpen()).toBe(true);
  });

  it("marks only the trigger and the footer, not the field beside it", async () => {
    bench({ confirm: true });
    const result = await agent.act({
      steps: [{ ref: "Team", action: "setValue", args: ["Acme"] }],
    });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(asked.filter(Boolean)).toStrictEqual([]);
  });
});

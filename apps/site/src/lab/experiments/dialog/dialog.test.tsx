import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { dialog } from "@/lab/experiments/dialog";
import { DialogBench } from "@/lab/experiments/dialog/dialog.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return !step.confirm || approve;
  },
});

const example = (label: string) => {
  const found = dialog.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) throw new Error(`No act() example "${label}"`);
  return { steps: found.steps };
};
const setOpen = (ref: string, open: boolean) => ({
  steps: [{ ref, action: "setOpen", args: [open] }],
});

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <DialogBench
      settings={settings}
      confirm={settings.confirm ? dialog.confirm : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const entry = () => agent.snapshot().find((item) => item.component === "dialog");
const isOpen = () => screen.queryByRole("dialog") !== null;

afterEach(() => {
  approve = false;
  asked.length = 0;
});

describe("Dialog, as an agent sees it", () => {
  test("is one component with setOpen and press, beside the field behind it", () => {
    bench();
    const labels = agent.snapshot().map((item) => item.label);
    expect(labels).toEqual(["Team", "Edit profile"]);
    expect(entry()?.actions).toEqual(["setOpen", "press"]);
    expect(entry()?.open).toBe(false);
  });

  test("opens by the trigger's name or the title while closed", async () => {
    for (const ref of ["Edit profile", "Profile", "dialog"]) {
      const view = bench();
      const result = await agent.act(setOpen(ref, true));
      expect(result.ok, `${ref}: ${result.error?.message}`).toBe(true);
      expect(isOpen()).toBe(true);
      view.unmount();
    }
  });

  test("once open, is named by its title and lists its text, buttons and field", async () => {
    bench();
    const result = await agent.act(setOpen("Profile", true));
    expect(result.open?.[0]).toMatchObject({
      label: "Profile",
      text: ["Profile", "Change how your name appears to your team.", "Display name"],
      buttons: ["Cancel", "Save", "Close"],
    });
    expect(result.appeared?.map((item) => item.label)).toContain("Display name");
  });

  test("loses the trigger's name once open, so a step that uses it fails", async () => {
    bench();
    const result = await agent.act(example("Rename by the trigger's name"));
    expect(result.ok).toBe(false);
    expect(result.error?.step).toBe(2);
    expect(result.error?.message).toContain('No component "Edit profile"');
    expect(isOpen()).toBe(true);
  });

  test("renames and saves in one call, and the app reads the return value", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(example("Rename and save"));
    expect(result.ok, result.error?.message).toBe(true);
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(screen.getByText("Grace Hopper")).toBeTruthy();
    expect(source).toEqual(["agent", "agent"]);
  });

  test("presses a button in a closed dialog by opening it first", async () => {
    bench();
    const result = await agent.act(example("Press Save while closed"));
    expect(result.ok, result.error?.message).toBe(true);
    const ref = entry()?.ref;
    expect(result.steps[0].result).toBe(
      `Pressed "Save", after opening ${ref}. ${ref} is closed now.`,
    );
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  test("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await agent.act(setOpen("Profile", true));
    const result = await agent.act(example("Close it"));
    expect(result.ok, result.error?.message).toBe(true);
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  test("stays closed when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await agent.act(example("Open it"));
    expect(isOpen()).toBe(false);
    expect(result.ok).toBe(false);
  });

  test("asks before each step under data-agent-confirm", async () => {
    bench({ confirm: true });
    let result = await agent.act(example("Open it"));
    expect(asked).toContain(dialog.confirm);
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
    approve = true;
    result = await agent.act(example("Open it"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(isOpen()).toBe(true);
  });

  test("marks only the trigger and the footer, not the field beside it", async () => {
    bench({ confirm: true });
    const result = await agent.act({
      steps: [{ ref: "Team", action: "setValue", args: ["Acme"] }],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(asked.filter(Boolean)).toEqual([]);
  });
});

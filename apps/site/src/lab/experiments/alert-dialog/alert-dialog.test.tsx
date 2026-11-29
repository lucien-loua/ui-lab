import { render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { alertDialog } from "@/lab/experiments/alert-dialog";
import { AlertDialogBench } from "@/lab/experiments/alert-dialog/alert-dialog.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return !step.confirm || approve;
  },
});

const ref = "Delete project";
const act = (...steps: { ref: string; action: string; args?: unknown[] }[]) => agent.act({ steps });
const press = (text: string) => ({ ref, action: "press", args: [text] });

function bench(settings: Settings = {}, details: { source: string; reason?: string }[] = []) {
  return render(
    <AlertDialogBench
      settings={settings}
      confirm={settings.confirm ? alertDialog.confirm : undefined}
      onChange={(change) => {
        details.push(change);
        if (!settings.cancel) return true;
        change.cancel();
        return false;
      }}
    />,
  );
}

const isOpen = () => screen.queryByRole("alertdialog") !== null;
const status = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Project status" }).value;

afterEach(() => {
  approve = false;
  asked.length = 0;
});

describe("Alert Dialog, as an agent sees it", () => {
  test("is one component with setOpen and press, beside the status", () => {
    bench();
    const entries = agent.snapshot().filter((item) => !item.offPage);
    expect(entries.map((item) => item.label)).toEqual(["Project status", ref, "Restore project"]);
    const entry = entries.find((item) => item.component === "alert-dialog");
    expect(entry?.actions).toEqual(["setOpen", "press"]);
    expect(entry?.open).toBe(false);
  });

  test("once open, lists its text and its two answers", async () => {
    bench();
    const result = await act({ ref, action: "setOpen", args: [true] });
    expect(result.open?.[0]).toMatchObject({
      label: ref,
      text: [
        "Delete project",
        "This permanently deletes the project and its files for everyone on your team.",
      ],
      buttons: ["Cancel", "Delete forever"],
    });
  });

  test("Cancel closes it and keeps the project, as the agent", async () => {
    const details: { source: string }[] = [];
    bench({}, details);
    const result = await agent.act({
      steps: alertDialog.examples.flatMap((example) =>
        "steps" in example && example.label === "Cancel" ? [example.steps] : [],
      )[0],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(isOpen()).toBe(false);
    expect(status()).toBe("Active");
    expect(details.every((item) => item.source === "agent")).toBe(true);
  });

  test("a press on the confirming button opens it, deletes, and reports the return value", async () => {
    const details: { source: string; reason?: string }[] = [];
    bench({}, details);
    const result = await act(press("Delete forever"), {
      ref: "Project status",
      action: "expect",
      args: ["Deleted"],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(isOpen()).toBe(false);
    expect(details.map((item) => item.reason)).toEqual(["imperative", "close-press"]);
  });

  test("names the buttons when the agent presses another", async () => {
    bench();
    const result = await act({ ref, action: "setOpen", args: [true] }, press("Nope"));
    expect(result.error?.message).toContain("Buttons: Cancel, Delete forever.");
  });

  test("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await act({ ref, action: "setOpen", args: [true] });
    expect((await act({ ref, action: "setOpen", args: [false] })).ok).toBe(true);
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  test("stays closed when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await act({ ref, action: "setOpen", args: [true] });
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("offers no way in while the trigger is disabled", async () => {
    bench({ disabled: true });
    const result = await act({ ref, action: "setOpen", args: [true] });
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("waits for a person before the confirming button deletes", async () => {
    bench({ confirm: true });
    let result = await act(press("Delete forever"));
    expect(asked).toContain(alertDialog.confirm);
    expect(result.ok).toBe(false);
    expect(status()).toBe("Active");
    expect(isOpen()).toBe(false);

    await act({ ref, action: "setOpen", args: [true] });
    result = await act(press("Delete forever"));
    expect(result.ok).toBe(false);
    expect(isOpen()).toBe(true);
    expect(status()).toBe("Active");

    approve = true;
    result = await act(press("Delete forever"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(status()).toBe("Deleted");
  });

  test("asks nothing for Cancel or for opening it", async () => {
    bench({ confirm: true });
    const result = await act({ ref, action: "setOpen", args: [true] }, press("Cancel"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(asked.filter(Boolean)).toEqual([]);
  });

  test("reports success while a slow action is still running", async () => {
    bench({ slow: true });
    const result = await act(press("Delete forever"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(status()).toBe("Active");
    expect(isOpen()).toBe(true);
    expect(screen.getByRole("button", { name: "Deleting…" })).toBeTruthy();
    await waitFor(() => expect(status()).toBe("Deleted"), { timeout: 3000 });
    expect(isOpen()).toBe(false);
  });

  test.each(alertDialog.examples.filter((example) => "steps" in example))(
    "the $label example works on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(true);
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(alertDialog.code({})).not.toContain("action=");
    const code = alertDialog.code({
      locked: true,
      slow: true,
      disabled: true,
      confirm: true,
      cancel: true,
    });
    for (const text of [
      "dismissible={false}",
      "action={() => wait(1200)}",
      "Deleting…",
      "<AlertDialogTrigger disabled",
      "data-agent-confirm",
      "details.cancel()",
    ])
      expect(code).toContain(text);
  });
});

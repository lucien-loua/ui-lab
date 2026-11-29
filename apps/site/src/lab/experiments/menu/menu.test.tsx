import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { menu } from "@/lab/experiments/menu";
import { MenuBench } from "@/lab/experiments/menu/menu.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const act = (ref: string, action: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref, action, args }] });
const press = (item: string) => act("Actions", "press", item);

function bench(settings: Settings = {}) {
  return render(
    <MenuBench
      settings={settings}
      confirm={settings.confirm ? "Deletes the project" : undefined}
      onChange={(details) => {
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const outcome = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Outcome" }).value;
const isOpen = () => screen.queryByRole("menu") !== null;
const entry = () => agent.snapshot().find((item) => item.label === "Actions" && !item.offPage);

describe("Menu, as an agent sees it", () => {
  test("is one closed component", () => {
    bench();
    expect(entry()?.actions).toEqual(["setOpen", "press"]);
    expect(isOpen()).toBe(false);
  });

  test("runs an item by its text", async () => {
    bench();
    expect((await press("Delete")).ok).toBe(true);
    expect(outcome()).toBe("Deleted");
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  test("lists its items as buttons, without their checked state", async () => {
    bench();
    await act("Actions", "setOpen", true);
    await waitFor(() =>
      expect(entry()?.buttons).toEqual([
        "Duplicate",
        "Archive",
        "Share",
        "Show grid",
        "By name",
        "By date",
        "Delete",
      ]),
    );
    expect(JSON.stringify(entry())).not.toContain("checked");
  });

  test("toggles a checkbox item and chooses a radio item", async () => {
    bench();
    await press("Show grid");
    expect(outcome()).toBe("Grid shown");
    await press("By date");
    expect(outcome()).toBe("Sorted by date");
  });

  test("refuses a disabled item", async () => {
    bench({ archived: true });
    expect((await press("Archive")).error?.message).toContain("is disabled now");
    expect(outcome()).toBe("Nothing yet");
  });

  test("stays closed for an agent while its trigger is disabled", async () => {
    bench({ disabled: true });
    expect((await act("Actions", "setOpen", true)).ok).toBe(false);
    expect((await press("Delete")).ok).toBe(false);
    expect(outcome()).toBe("Nothing yet");
  });

  test("reports a failing action as done, while the app shows the failure", async () => {
    bench({ fails: true });
    expect((await press("Duplicate")).ok).toBe(true);
    await waitFor(() => expect(outcome()).toBe("Couldn't duplicate. Try again."), {
      timeout: 2000,
    });
  });

  test.fails("fails the step of a failing action (ui-sdk reports success)", async () => {
    bench({ fails: true });
    expect((await press("Duplicate")).ok).toBe(false);
  });

  test("waits for a person before the marked item", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await press("Delete")).ok).toBe(false);
    expect(outcome()).toBe("Nothing yet");
    approve = true;
    expect((await press("Delete")).ok).toBe(true);
    expect(outcome()).toBe("Deleted");
  });

  test("stays closed when the app cancels", async () => {
    bench({ cancel: true });
    expect((await act("Actions", "setOpen", true)).ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("a person opens it by pressing the trigger", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(isOpen()).toBe(true);
  });

  test.each(menu.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(
        !["Disabled item", "Disabled trigger"].includes(example.label),
      );
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(menu.code({})).not.toContain("disabled");
    const code = menu.code({
      disabled: true,
      archived: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of ["disabled", 'dir="rtl"', "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { menu } from "@/lab/experiments/menu";
import { MenuBench } from "@/lab/experiments/menu/menu.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const act = async (ref: string, action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref, action, args }] });
const press = async (item: string) => await act("Actions", "press", item);

const bench = (settings: Settings = {}) =>
  render(
    <MenuBench
      settings={settings}
      confirm={settings.confirm ? "Deletes the project" : undefined}
      onChange={(details) => {
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const outcome = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Outcome" }).value;
const isOpen = () => screen.queryByRole("menu") !== null;
const entry = () =>
  agent.snapshot().find((item) => item.label === "Actions" && item.offPage !== true);

describe("Menu, as an agent sees it", () => {
  it("is one closed component", () => {
    bench();
    expect(entry()?.actions).toStrictEqual(["setOpen", "press"]);
    expect(isOpen()).toBe(false);
  });

  it("runs an item by its text", async () => {
    bench();
    await expect(press("Delete")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(outcome()).toBe("Deleted");
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
  });

  it("lists its items as buttons, without their checked state", async () => {
    bench();
    await act("Actions", "setOpen", true);
    await waitFor(() => {
      expect(entry()?.buttons).toStrictEqual([
        "Duplicate",
        "Archive",
        "Share",
        "Show grid",
        "By name",
        "By date",
        "Delete",
      ]);
    });
    expect(JSON.stringify(entry())).not.toContain("checked");
  });

  it("toggles a checkbox item and chooses a radio item", async () => {
    bench();
    await press("Show grid");
    expect(outcome()).toBe("Grid shown");
    await press("By date");
    expect(outcome()).toBe("Sorted by date");
  });

  it("refuses a disabled item", async () => {
    bench({ archived: true });
    const refused = await press("Archive");
    expect(refused.error?.message).toContain("is disabled now");
    expect(outcome()).toBe("Nothing yet");
  });

  it("stays closed for an agent while its trigger is disabled", async () => {
    bench({ disabled: true });
    await expect(act("Actions", "setOpen", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    await expect(press("Delete")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(outcome()).toBe("Nothing yet");
  });

  it("reports a failing action as done, while the app shows the failure", async () => {
    bench({ fails: true });
    await expect(press("Duplicate")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(
      () => {
        expect(outcome()).toBe("Couldn't duplicate. Try again.");
      },
      {
        timeout: 2000,
      },
    );
  });

  it.fails("fails the step of a failing action (vercel-labs/ui#1561)", async () => {
    bench({ fails: true });
    await expect(press("Duplicate")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
  });

  it("waits for a person before the marked item", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(press("Delete")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(outcome()).toBe("Nothing yet");
    approve = true;
    await expect(press("Delete")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(outcome()).toBe("Deleted");
  });

  it("stays closed when the app cancels", async () => {
    bench({ cancel: true });
    await expect(act("Actions", "setOpen", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(isOpen()).toBe(false);
  });

  it("a person opens it by pressing the trigger", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Actions" }));
    expect(isOpen()).toBe(true);
  });

  it.each(menu.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({
          ok: !["Disabled item", "Disabled trigger"].includes(example.label),
        }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(menu.code({})).not.toContain("disabled");
    const code = menu.code({
      disabled: true,
      archived: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of ["disabled", 'dir="rtl"', "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});

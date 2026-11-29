import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createPopoverController } from "@ui-sdk/react/popover";
import { act as flush } from "react";
import { describe, expect, test } from "vite-plus/test";
import { popover } from "@/lab/experiments/popover";
import { PopoverBench } from "@/lab/experiments/popover/popover.bench";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const act = (ref: string, action: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref, action, args }] });
const open = (value: unknown = true) => act("Reminder", "setOpen", value);

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <PopoverBench
      settings={settings}
      confirm={settings.confirm ? "Changes the reminder" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const isOpen = () => screen.queryByRole("dialog") !== null;
const saved = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last saved" }).value;
const example = (label: string) => {
  const found = popover.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) throw new Error(`No act() example "${label}"`);
  return { steps: found.steps };
};

describe("Popover, as an agent sees it", () => {
  test("is one closed component, named by its trigger", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => entry.label)).toEqual(["Reminder", "Last saved"]);
    expect(entries[0].actions).toEqual(["setOpen", "press"]);
  });

  test("opens, writes and saves in one call, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act(example("Write and save"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(saved()).toBe("Water the plants");
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(sources).toEqual(["agent"]);
  });

  test("keeps an empty note open and unsaved", async () => {
    bench();
    await open();
    await act("Reminder", "press", "Save");
    expect(isOpen()).toBe(true);
    expect(saved()).toBe("Nothing yet");
  });

  test("takes only true or false", async () => {
    bench();
    expect((await open("true")).error?.message).toContain("true or false");
    expect(isOpen()).toBe(false);
  });

  test("keeps its fields out of reach while closed", async () => {
    bench();
    expect((await agent.act(example("Write while closed"))).ok).toBe(false);
  });

  test("stays closed for an agent while its trigger is disabled", async () => {
    const sources: string[] = [];
    bench({ disabled: true }, sources);
    expect((await open()).ok).toBe(false);
    expect((await act("Reminder", "press", "Save")).ok).toBe(false);
    expect(isOpen()).toBe(false);
    expect(saved()).toBe("Nothing yet");
    expect(sources).toEqual([]);
  });

  test.each([
    ["a disabled fieldset", { fieldset: true }],
    ["a focusable disabled trigger", { fieldset: false }],
  ])("stays closed with %s", async (_, { fieldset }) => {
    const element = (
      <Popover>
        <PopoverTrigger disabled={!fieldset} focusableWhenDisabled={!fieldset}>
          Filters
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Filters</PopoverTitle>
        </PopoverContent>
      </Popover>
    );
    render(fieldset ? <fieldset disabled>{element}</fieldset> : element);
    expect((await act("Filters", "setOpen", true)).ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("leaves the app's own controller free", () => {
    const controller = createPopoverController();
    render(
      <Popover controller={controller}>
        <PopoverTrigger disabled>Filters</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Filters</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    flush(() => void controller.setOpen(true));
    expect(isOpen()).toBe(true);
  });

  test("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await open();
    expect((await open(false)).ok).toBe(true);
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  test("stays closed when the app cancels", async () => {
    bench({ cancel: true });
    expect((await open()).ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("waits for a person on a marked trigger", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await open()).ok).toBe(false);
    approve = true;
    expect((await open()).ok).toBe(true);
  });

  test("a person opens it by pressing the trigger", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Reminder" }));
    expect(isOpen()).toBe(true);
  });

  test.each(popover.examples.filter((item) => "steps" in item))(
    "the $label example runs on its own",
    async (item) => {
      bench(item.settings);
      if (!("steps" in item)) return;
      const result = await agent.act({ steps: item.steps });
      expect(result.ok, result.error?.message).toBe(
        ["Open it", "Write and save"].includes(item.label),
      );
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(popover.code({})).not.toContain("disabled");
    const code = popover.code({
      disabled: true,
      locked: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of [
      "disabled",
      "dismissible={false}",
      'dir="rtl"',
      "data-agent-confirm",
      "details.cancel()",
    ])
      expect(code).toContain(text);
  });
});

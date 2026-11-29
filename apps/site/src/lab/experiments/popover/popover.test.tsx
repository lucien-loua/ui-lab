import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createPopoverController } from "@ui-sdk/react/popover";
import { act as flush } from "react";
import { describe, expect, it } from "vite-plus/test";
import { popover } from "@/lab/experiments/popover";
import { PopoverBench } from "@/lab/experiments/popover/popover.bench";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const act = async (ref: string, action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref, action, args }] });
const open = async (value: unknown = true) => await act("Reminder", "setOpen", value);

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <PopoverBench
      settings={settings}
      confirm={settings.confirm ? "Changes the reminder" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const isOpen = () => screen.queryByRole("dialog") !== null;
const saved = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last saved" }).value;
const example = (label: string) => {
  const found = popover.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) {
    throw new Error(`No act() example "${label}"`);
  }
  return { steps: found.steps };
};

describe("Popover, as an agent sees it", () => {
  it("is one closed component, named by its trigger", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => entry.label)).toStrictEqual(["Reminder", "Last saved"]);
    expect(entries[0].actions).toStrictEqual(["setOpen", "press"]);
  });

  it("opens, writes and saves in one call, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await agent.act(example("Write and save"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(saved()).toBe("Water the plants");
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
    expect(sources).toStrictEqual(["agent"]);
  });

  it("keeps an empty note open and unsaved", async () => {
    bench();
    await open();
    await act("Reminder", "press", "Save");
    expect(isOpen()).toBe(true);
    expect(saved()).toBe("Nothing yet");
  });

  it("takes only true or false", async () => {
    bench();
    const refused = await open("true");
    expect(refused.error?.message).toContain("true or false");
    expect(isOpen()).toBe(false);
  });

  it("keeps its fields out of reach while closed", async () => {
    bench();
    await expect(agent.act(example("Write while closed"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
  });

  it("stays closed for an agent while its trigger is disabled", async () => {
    const sources: string[] = [];
    bench({ disabled: true }, sources);
    await expect(open()).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    await expect(act("Reminder", "press", "Save")).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(isOpen()).toBe(false);
    expect(saved()).toBe("Nothing yet");
    expect(sources).toStrictEqual([]);
  });

  it.each([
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
    await expect(act("Filters", "setOpen", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(isOpen()).toBe(false);
  });

  it("leaves the app's own controller free", () => {
    const controller = createPopoverController();
    render(
      <Popover controller={controller}>
        <PopoverTrigger disabled>Filters</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Filters</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    flush(() => {
      controller.setOpen(true);
    });
    expect(isOpen()).toBe(true);
  });

  it("closes with setOpen even when it isn't dismissible", async () => {
    bench({ locked: true });
    await open();
    await expect(open(false)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(isOpen()).toBe(false);
    });
  });

  it("stays closed when the app cancels", async () => {
    bench({ cancel: true });
    await expect(open()).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(isOpen()).toBe(false);
  });

  it("waits for a person on a marked trigger", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(open()).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(open()).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("a person opens it by pressing the trigger", () => {
    bench();
    fireEvent.click(screen.getByRole("button", { name: "Reminder" }));
    expect(isOpen()).toBe(true);
  });

  it.each(popover.examples.filter((item) => "steps" in item))(
    "the $label example runs on its own",
    async (item) => {
      bench(item.settings);
      if (!("steps" in item)) {
        return;
      }
      const result = await agent.act({ steps: item.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: ["Open it", "Write and save"].includes(item.label) }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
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
    ]) {
      expect(code).toContain(text);
    }
  });
});

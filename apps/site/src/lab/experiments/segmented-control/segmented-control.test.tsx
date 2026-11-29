import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createSegmentedControlController } from "@ui-sdk/react/segmented-control";
import { act as flush } from "react";
import { describe, expect, test } from "vite-plus/test";
import { segmentedControl } from "@/lab/experiments/segmented-control";
import { SegmentedControlBench } from "@/lab/experiments/segmented-control/segmented-control.bench";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const set = (value: unknown, ref = "Layout") =>
  agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <SegmentedControlBench
      settings={settings}
      confirm={settings.confirm ? "Changes the layout" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const checked = () =>
  screen.queryAllByRole("radio", { checked: true }).map((item) => item.textContent);

describe("Segmented Control, as an agent sees it", () => {
  test("is one component per control, with its options", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.component, entry.label, entry.actions])).toEqual([
      ["segmented-control", "Layout", ["setValue"]],
      ["segmented-control", "Density", ["setValue"]],
    ]);
    expect(entries[0].items?.map((item) => item.label)).toEqual(["List", "Grid", "Board"]);
  });

  test.each(["grid", "Grid"])("chooses %s, as the agent", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set(value)).ok).toBe(true);
    expect(checked()).toEqual(["Grid", "Regular"]);
    expect(sources).toEqual(["agent"]);
  });

  test("takes an option's name as the step's ref", async () => {
    bench();
    expect((await set("grid", "Grid")).ok).toBe(true);
    expect(checked()).toEqual(["Grid", "Regular"]);
  });

  test("refuses an unknown option with the choices", async () => {
    bench();
    expect((await set("Calendar")).error?.message).toContain("Its items: List, Grid, Board.");
    expect(checked()).toEqual(["List", "Regular"]);
  });

  test("refuses a disabled option", async () => {
    bench({ disabled: true });
    expect((await set("Board")).error?.message).toContain("is disabled now");
    expect(checked()).toEqual(["List", "Regular"]);
  });

  test.each([[["grid"]], [["grid", "board"]], [[]], [""], [null]])(
    "refuses %j and keeps its choice",
    async (value) => {
      const sources: string[] = [];
      bench({}, sources);
      expect((await set(value)).ok).toBe(false);
      expect(checked()).toEqual(["List", "Regular"]);
      expect(sources).toEqual([]);
    },
  );

  test("lets the app's own controller clear it", () => {
    const controller = createSegmentedControlController();
    render(
      <SegmentedControl aria-label="Range" controller={controller} defaultValue="day">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
      </SegmentedControl>,
    );
    flush(() => void controller.setValue(null));
    expect(checked()).toEqual([]);
  });

  test.each(["groupDisabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await set("grid")).error?.message).toContain("It takes: nothing.");
  });

  test("keeps its choice when the app cancels", async () => {
    bench({ cancel: true });
    expect((await set("grid")).ok).toBe(false);
    expect(checked()).toEqual(["List", "Regular"]);
  });

  test("waits for a person on a marked control", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await set("grid")).ok).toBe(false);
    approve = true;
    expect((await set("grid")).ok).toBe(true);
  });

  test("a person presses an option", () => {
    bench();
    fireEvent.click(screen.getByRole("radio", { name: "Board" }));
    expect(checked()).toEqual(["Board", "Regular"]);
  });

  test.each(segmentedControl.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(example.label === "Choose by label");
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(segmentedControl.code({})).not.toContain("disabled");
    const code = segmentedControl.code({
      disabled: true,
      groupDisabled: true,
      readOnly: true,
      followHover: true,
      confirm: true,
      cancel: true,
      rtl: true,
    });
    for (const text of [
      "disabled",
      "readOnly",
      "followHover",
      'dir="rtl"',
      "data-agent-confirm",
      "details.cancel()",
    ])
      expect(code).toContain(text);
  });
});

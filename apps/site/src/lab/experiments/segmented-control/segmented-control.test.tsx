import { fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { createSegmentedControlController } from "@ui-sdk/react/segmented-control";
import { act as flush } from "react";
import { describe, expect, it } from "vite-plus/test";
import { segmentedControl } from "@/lab/experiments/segmented-control";
import { SegmentedControlBench } from "@/lab/experiments/segmented-control/segmented-control.bench";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const set = async (value: unknown, ref = "Layout") =>
  await agent.act({ steps: [{ ref, action: "setValue", args: [value] }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <SegmentedControlBench
      settings={settings}
      confirm={settings.confirm ? "Changes the layout" : undefined}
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

const checked = () =>
  screen.queryAllByRole("radio", { checked: true }).map((item) => item.textContent);

describe("Segmented Control, as an agent sees it", () => {
  it("is one component per control, with its options", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => [entry.component, entry.label, entry.actions])).toStrictEqual([
      ["segmented-control", "Layout", ["setValue"]],
      ["segmented-control", "Density", ["setValue"]],
    ]);
    expect(entries[0].items?.map((item) => item.label)).toStrictEqual(["List", "Grid", "Board"]);
  });

  it.each(["grid", "Grid"])("chooses %s, as the agent", async (value) => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(checked()).toStrictEqual(["Grid", "Regular"]);
    expect(sources).toStrictEqual(["agent"]);
  });

  it("takes an option's name as the step's ref", async () => {
    bench();
    await expect(set("grid", "Grid")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(checked()).toStrictEqual(["Grid", "Regular"]);
  });

  it("refuses an unknown option with the choices", async () => {
    bench();
    const refused = await set("Calendar");
    expect(refused.error?.message).toContain("Its items: List, Grid, Board.");
    expect(checked()).toStrictEqual(["List", "Regular"]);
  });

  it("refuses a disabled option", async () => {
    bench({ disabled: true });
    const refused = await set("Board");
    expect(refused.error?.message).toContain("is disabled now");
    expect(checked()).toStrictEqual(["List", "Regular"]);
  });

  it.each([[["grid"]], [["grid", "board"]], [[]], [""], [null]])(
    "refuses %j and keeps its choice",
    async (value) => {
      const sources: string[] = [];
      bench({}, sources);
      await expect(set(value)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
      expect(checked()).toStrictEqual(["List", "Regular"]);
      expect(sources).toStrictEqual([]);
    },
  );

  it("lets the app's own controller clear it", () => {
    const controller = createSegmentedControlController();
    render(
      <SegmentedControl aria-label="Range" controller={controller} defaultValue="day">
        <SegmentedControlItem value="day">Day</SegmentedControlItem>
      </SegmentedControl>,
    );
    flush(() => {
      controller.setValue(null);
    });
    expect(checked()).toStrictEqual([]);
  });

  it.each(["groupDisabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const refused = await set("grid");
    expect(refused.error?.message).toContain("It takes: nothing.");
  });

  it("keeps its choice when the app cancels", async () => {
    bench({ cancel: true });
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(checked()).toStrictEqual(["List", "Regular"]);
  });

  it("waits for a person on a marked control", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(set("grid")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("a person presses an option", () => {
    bench();
    fireEvent.click(screen.getByRole("radio", { name: "Board" }));
    expect(checked()).toStrictEqual(["Board", "Regular"]);
  });

  it.each(segmentedControl.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: example.label === "Choose by label" }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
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
    ]) {
      expect(code).toContain(text);
    }
  });
});

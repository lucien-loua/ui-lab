import type { Experiment } from "@/lab/types";
import { MeterBench } from "@/lab/experiments/meter/meter.bench";
import { meterCode } from "@/lab/experiments/meter/meter.code";

const ref = "Storage used";

const meter: Experiment = {
  id: "meter",
  name: "Meter",
  confirm: "Adds 10 GB",
  controls: [
    {
      key: "overflow",
      label: "value above max",
      description: "Starts at 120 on a 0 to 100 scale. The bar shows 100 %.",
    },
    {
      key: "unit",
      label: 'format={{ style: "unit" }}',
      description: "The value reads `68 GB` instead of `68%`.",
    },
    {
      key: "label",
      label: "getValueLabel",
      description: "A screen reader hears `68 GB used of 100 GB`.",
    },
  ],
  examples: [
    {
      label: "Add 10 GB",
      description: "Presses Add 10 GB. The meter moves, and the step reports no change.",
      steps: [{ ref: "Add 10 GB", action: "press" }],
    },
    {
      label: "Free 10 GB",
      description: "Presses Free 10 GB.",
      steps: [{ ref: "Free 10 GB", action: "press" }],
    },
    {
      label: "Set the value",
      description: "Asks to set the meter's value, which only the app does. The run ends failed.",
      steps: [{ ref, action: "setValue", args: [10] }],
    },
    {
      label: "Expect a value",
      description: "Asks to check the value with expect, which reads null. The run ends failed.",
      steps: [{ ref, action: "expect", args: [68] }],
    },
    {
      label: "Read the meter",
      description: "Finds it by its label, with its value and limits. Run it again after a press.",
      query: { within: ref },
    },
    {
      label: "By kind",
      description: "Finds every meter on the page.",
      query: { kind: "meter" },
    },
  ],
  notes: [
    "An agent sees a `meter` with its `value`, `min` and `max`, and no action: it can read it, never set it. `setValue` fails with `takes no setValue now`.",
    "A press that moves the meter reports nothing: its step reads `Pressed` with no change and `values` stays empty. The new value shows on the next `snapshot()` or `query`, up and down.",
    "`expect` can't check it: it reads `null` for any value, so `expect` fails with `is null, not 68`. Read the value from the snapshot.",
    "A value above the maximum reads as given, `120` then `130`, while the page shows the maximum: `aria-valuenow` and the text say `100`, and the fill is full. An agent that compares the value with `max` sees an overflow a person can't.",
    "The agent gets the raw number, not the unit or the text a screen reader hears: with `getValueLabel` the page says `68 GB used of 100 GB` and the agent reads `68`.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the indicator is as wide as the value: 196 px of a 288 px track at 68, 225 px at 78 after `Add 10 GB`, and the full 288 px when the value is 120. With the unit format the page reads `68 GB used of 100 GB` and shows `68 GB`.",
    "The lab's `Expect a value` example fails with `is null, not 68`, and `Add 10 GB` ends in a few milliseconds with `1/1 steps`.",
    "In right to left the bar fills from the right and the buttons mirror, and `68 GB` reads `GB 68`. At 390 px the meter stays 288 px wide and nothing scrolls sideways.",
    "Not checked: the light theme, a touch screen, and a screen reader's announcement.",
  ],
  code: meterCode,
  Bench: MeterBench,
};

export { meter };

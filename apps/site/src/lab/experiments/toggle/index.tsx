import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { toggleCode } from "@/lab/experiments/toggle/toggle.code";

const working = { groupDisabled: false, disabled: false };
const set = (ref: string, value: unknown) => ({ ref, action: "setValue", args: [value] });

const toggle: Experiment = {
  id: "toggle",
  name: "Toggle",
  confirm: "Changes the formatting",
  controls: [
    { key: "disabled", label: "disabled toggle", description: "Underline stays pressed." },
    { key: "groupDisabled", label: "disabled groups", description: "Nothing can be pressed." },
  ],
  examples: [
    {
      label: "Format the text",
      description: "Sets which formats are pressed, all at once.",
      settings: working,
      steps: [set("Formatting", ["bold", "italic"])],
    },
    {
      label: "Center it",
      description: "Presses one alignment, which releases the other.",
      settings: working,
      steps: [{ ref: "Align center", action: "setPressed", args: [true] }],
    },
    {
      label: "Pin it",
      description: "Presses a toggle that stands alone.",
      settings: working,
      steps: [{ ref: "Pin", action: "setPressed", args: [true] }],
    },
    {
      label: "Unknown format",
      description: "Refused: no toggle has that value.",
      settings: working,
      steps: [set("Formatting", ["strike"])],
    },
    {
      label: "No alignment",
      description: "One stays pressed: the component refuses this.",
      settings: working,
      steps: [set("Alignment", [])],
    },
    {
      label: "Release a disabled one",
      description: "Underline is disabled: the component refuses this.",
      settings: { ...working, disabled: true },
      steps: [set("Formatting", [])],
    },
    {
      label: "Read the toggles",
      description: "Returns each toggle and group with its state.",
      query: { kind: "toggle" },
    },
  ],
  notes: [
    "The agent sees every toggle as a `toggle` with `setPressed`, and each group as one more `toggle` with `setValue` and `toggle`, named by its `aria-label`. Give each toggle in a group a `value`.",
    "A single toggle takes only `true` or `false`: the text `false` is refused.",
    "A disabled toggle or group, or a disabled `fieldset` around it, takes no action. `data-agent-confirm` on a group covers its toggles.",
    "A group refuses a value no toggle has and keeps a repeated one once. Left alone, ui-sdk's lets an agent empty a `deselectable={false}` group with `[]`, as its docs say, or release a disabled toggle with it (vercel-labs/ui#1659). This `ToggleGroup` cancels those agent changes; the app's own controller calls pass.",
    "A refused or cancelled `setValue` or `toggle` fails the step.",
    "A group's `setValue` and `toggle` don't run a toggle's own `onPressedChange` (vercel-labs/ui#1660), so cancel in the group's `onValueChange`.",
    "Without `multiple`, `setValue` keeps the first value of a longer list.",
  ],
  browserNotes: [
    "A toggle is 32 px high. A pressed one is filled, at 17.93:1 against the page in light and 15.72:1 in dark, so it doesn't look like a hover.",
    "Arrows move focus without pressing and wrap inside a group, and Tab goes to the next group. A focused pressed toggle shows a 2 px line of the page color inside its fill.",
    "With touch emulated, a tap presses, a second one releases, and no hover color stays.",
    "In right to left the groups mirror and the start and end icons flip. At 390 px nothing scrolls sideways.",
  ],
  code: toggleCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/toggle/toggle.bench");
    return { default: bench.ToggleBench };
  }),
};

export { toggle };

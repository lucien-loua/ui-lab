import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { segmentedControlCode } from "@/lab/experiments/segmented-control/segmented-control.code";

const working = { readOnly: false, groupDisabled: false, disabled: false };
const set = (value: unknown) => ({ ref: "Layout", action: "setValue", args: [value] });

const segmentedControl: Experiment = {
  id: "segmented-control",
  name: "Segmented Control",
  confirm: "Changes the layout",
  controls: [
    { key: "disabled", label: "disabled option", description: "Board can't be chosen." },
    { key: "groupDisabled", label: "disabled controls", description: "Nothing can be focused." },
    { key: "readOnly", label: "readOnly", description: "Focusable, but nothing changes." },
    {
      key: "followHover",
      label: "followHover",
      description: "Layout's indicator follows the pointer.",
    },
  ],
  examples: [
    {
      label: "Choose by label",
      description: "Sets the layout by an option's label, then checks it.",
      settings: working,
      steps: [set("Grid"), { ref: "Layout", action: "expect", args: ["grid"] }],
    },
    {
      label: "Unknown option",
      description: "Refused, with the choices.",
      settings: working,
      steps: [set("Calendar")],
    },
    {
      label: "Disabled option",
      description: "Board is refused.",
      settings: { ...working, disabled: true },
      steps: [set("Board")],
    },
    {
      label: "A list",
      description: "A control takes one value: the component refuses this.",
      settings: working,
      steps: [set(["grid"])],
    },
    {
      label: "Nothing",
      description: "An agent can't uncheck every option.",
      settings: working,
      steps: [set(null)],
    },
    {
      label: "List the options",
      description: "Returns each option as a choice.",
      query: { within: "Layout" },
    },
  ],
  notes: [
    "The agent sees one `segmented-control` component per control, named by its Field's label or `aria-label`, with its options as `items` and one action, `setValue`. An option's name works as the step's `ref`.",
    "`setValue` takes an option's value or label. An unknown one is refused with the choices, and a disabled one with `is disabled now`. A disabled or read-only control, or one in a disabled `fieldset`, takes no action.",
    "A list and an empty text are refused. Left alone, ui-sdk's control takes `null` and checks nothing: this `SegmentedControl` cancels that from an agent, so the step fails; the app can still clear it with `null`.",
    "`data-agent-confirm` goes on the control.",
  ],
  browserNotes: [
    "An option is 26 px high, and 24 px in the small size and in a vertical control. The indicator's edge is at 3.43:1 against the track in light and 5.79:1 in dark.",
    "A focused option gets a line of the text color inside its edge. Arrows move the focus and the choice together, and the indicator slides there.",
    "With `followHover`, the indicator leaves the checked option for the one under the pointer: only the text color still shows the choice.",
    "In right to left the options mirror. At 390 px nothing scrolls sideways.",
  ],
  code: segmentedControlCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/segmented-control/segmented-control.bench");
    return { default: bench.SegmentedControlBench };
  }),
};

export { segmentedControl };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { radioCode } from "@/lab/experiments/radio/radio.code";

const working = { readOnly: false, groupDisabled: false, disabled: false };
const set = (value: unknown) => ({ ref: "Billing period", action: "setValue", args: [value] });

const radio: Experiment = {
  id: "radio",
  name: "Radio",
  confirm: "Changes the billing period",
  controls: [
    { key: "disabled", label: "disabled option", description: "Lifetime can't be chosen." },
    { key: "groupDisabled", label: "disabled group", description: "Nothing can be focused." },
    { key: "readOnly", label: "readOnly", description: "Arrows move focus, nothing changes." },
  ],
  examples: [
    {
      label: "Choose by label",
      description: "Sets the group by an option's label, then checks it.",
      settings: working,
      steps: [set("Yearly"), { ref: "Billing period", action: "expect", args: ["yearly"] }],
    },
    {
      label: "Unknown option",
      description: "Refused, with the choices.",
      settings: working,
      steps: [set("Weekly")],
    },
    {
      label: "Disabled option",
      description: "Lifetime is refused.",
      settings: { ...working, disabled: true },
      steps: [set("Lifetime")],
    },
    {
      label: "A list",
      description: "A group takes one value: the component refuses this.",
      settings: working,
      steps: [set(["yearly"])],
    },
    {
      label: "List the options",
      description: "Returns each option as a choice.",
      query: { within: "Billing period" },
    },
  ],
  notes: [
    "The agent sees one `radio` component, the group, named by its Field's label, with its options as `items` and one action, `setValue`. The radios aren't components, but an option's name works as the step's `ref`.",
    "`setValue` takes an option's value or label. An unknown one is refused with the choices, and a disabled one with `is disabled now`. A disabled or read-only group takes no action.",
    "A list and an empty text are refused. Left alone, ui-sdk's group takes `null` and checks nothing: this `RadioGroup` cancels that from an agent, so the step fails; the app can still clear it with `null`.",
    "`data-agent-confirm` goes on the group.",
  ],
  browserNotes: [
    "A radio is 16 px with a 24 px target, and its label chooses it too. The edge of an unchecked one is at 3.15:1 in light and 4.36:1 in dark.",
    "Arrow keys move the choice and the focus ring follows. The dot scales in.",
    "In right to left the radios move to the other side by themselves. At 390 px nothing scrolls sideways.",
    "With keyboard focus, the line inside the edge turns to the text color on an empty radio (6.28:1 change in light, 4:1 in dark) and to the page color inside a checked one (17.93:1 and 15.72:1).",
  ],
  code: radioCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/radio/radio.bench");
    return { default: bench.RadioBench };
  }),
};

export { radio };

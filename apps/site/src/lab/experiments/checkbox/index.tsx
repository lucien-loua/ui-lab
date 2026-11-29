import type { Experiment } from "@/lab/types";
import { CheckboxBench } from "@/lab/experiments/checkbox/checkbox.bench";
import { checkboxCode } from "@/lab/experiments/checkbox/checkbox.code";

const editable = { readOnly: false, disabled: false };

const checkbox: Experiment = {
  id: "checkbox",
  name: "Checkbox",
  confirm: "Changes the notification channels",
  controls: [
    { key: "disabled", label: "disabled", description: "The SMS box can't be changed." },
    { key: "readOnly", label: "readOnly", description: "Focusable, but nothing changes." },
  ],
  examples: [
    {
      label: "Check one",
      description: "Checks Push by its label.",
      settings: editable,
      steps: [{ ref: "Push", action: "setChecked", args: [true] }],
    },
    {
      label: "Check all",
      description: "Checks the parent, which checks every channel.",
      settings: editable,
      steps: [
        { ref: "All channels", action: "setChecked", args: [true] },
        { ref: "SMS", action: "expect", args: [true] },
      ],
    },
    {
      label: "Replace the list",
      description: "Sets the group's checked values in one step.",
      settings: editable,
      steps: [{ ref: "Notification channels", action: "setValue", args: [["push", "sms"]] }],
    },
    {
      label: "Uncheck all",
      description: "Unchecks every channel through the group.",
      settings: editable,
      steps: [{ ref: "Notification channels", action: "setAll", args: [false] }],
    },
    {
      label: "Labels for values",
      description: "The group takes values, so the component refuses this.",
      settings: editable,
      steps: [{ ref: "Notification channels", action: "setValue", args: [["Push"]] }],
    },
    { label: "Read the boxes", description: "Lists the checkboxes.", query: { kind: "checkbox" } },
  ],
  notes: [
    "Each box is a `checkbox` with `setChecked`, named by its label, and the group is a `checkbox` with `setValue` and `setAll`, named by `aria-label`. A `press` fails with `has nothing to press now`.",
    'The parent reads `"indeterminate"` while some boxes are checked. Checking it checks every enabled box. Asking it for `"indeterminate"` unchecks them all and succeeds.',
    "With a disabled box, checking the parent checks the others, yet the step fails with `didn't take` because the parent stays mixed. Check the boxes, not the error.",
    "The group takes values, not labels, as one array. It lists no choices to `query`.",
    "Left alone, ui-sdk's group lets `setValue` check a disabled box and take any value, labels included, while the step succeeds (vercel-labs/ui#1540 covers the values). This `CheckboxGroup` cancels both, given `allValues`, so the step fails with nothing changed.",
    "`setValue` with one string is taken as a list of one.",
    "A disabled or read-only box takes no action. `data-agent-confirm` on the group covers each box in it.",
  ],
  browserNotes: [
    "The edge of an unchecked box is at 3.74:1 on the page in light and 5.15:1 in dark.",
    "Tab reaches each box, which shows its focus ring. Each row is 24 px tall and its label checks the box.",
    "In right to left the boxes move to the other side by themselves. At 390 px nothing scrolls sideways.",
    "In the console, `setValue` with a label fails and the boxes stay as they were.",
    "With keyboard focus, the line inside the edge turns to the text color on an empty box (6.28:1 change in light, 4:1 in dark) and to the page color inside a checked one (17.93:1 and 15.72:1).",
  ],
  code: checkboxCode,
  Bench: CheckboxBench,
};

export { checkbox };

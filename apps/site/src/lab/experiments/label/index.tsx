import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { labelCode } from "@/lab/experiments/label/label.code";

const label: Experiment = {
  id: "label",
  name: "Label",
  confirm: "Changes your email",
  controls: [
    {
      key: "overlap",
      label: "overlapping names",
      description: "The first field is just “Email”, beside “Work email”.",
    },
    {
      key: "hintInside",
      label: "hint inside the label",
      description: "The hint is written in the label.",
    },
  ],
  examples: [
    {
      label: "Fill the form",
      description: "Names each control by its label.",
      steps: [
        { ref: "Personal email", action: "setValue", args: ["ada@example.com"] },
        { ref: "Plan", action: "setValue", args: ["pro"] },
        { ref: "Product updates", action: "setChecked", args: [true] },
      ],
    },
    {
      label: "Overlapping names",
      description: "Asks for Email when two names hold that word.",
      settings: { overlap: true },
      steps: [{ ref: "Email", action: "setValue", args: ["ada@example.com"] }],
    },
    {
      label: "Hint in the label",
      description: "Looks up the field whose label holds a hint.",
      settings: { hintInside: true },
      query: { text: "share" },
    },
    {
      label: "Press a label",
      description: "Presses the switch through its label.",
      steps: [{ ref: "Product updates", action: "press" }],
    },
  ],
  notes: [
    "An agent sees no label: each control takes its label as its name. That holds for an input, a switch, a radio group and a slider, which a plain `<label>` can't name.",
    "A `Label` has nothing to press: change the control it names, with its own action.",
    "Anything written in the label joins the name, a hint included. Keep hints outside. A star under `aria-hidden` stays out.",
    "Give each name a word the others lack: `Email` fits both `Email` and `Work email`, so the step fails and asks for a `ref`, even on the exact name.",
    "A control with its own `aria-label` keeps that name instead of the label's.",
    "Put `data-agent-confirm` and `data-agent-secret` on the control. On its `Label`, the first does nothing, and the second leaves the control without a name and its value readable.",
  ],
  browserNotes: [
    "A press on `Plan` focused the checked radio, and a press on `Product updates` turned the switch on without selecting text.",
    "Through WebMCP the controls carried the names the tests expect, `Email` alone was refused as fitting two, and a hint in the label was read after a space, where jsdom glues it to the word before.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: a screen reader and touch.",
  ],
  code: labelCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/label/label.bench");
    return { default: bench.LabelBench };
  }),
};

export { label };

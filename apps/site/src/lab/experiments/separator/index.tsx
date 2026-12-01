import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { separatorCode } from "@/lab/experiments/separator/separator.code";

const press = (ref: string) => ({ ref, action: "press" });
const deleted = (value: string) => ({ ref: "Deleted", action: "expect", args: [value] });

const separator: Experiment = {
  id: "separator",
  name: "Separator",
  confirm: "Deletes your account",
  controls: [
    { key: "vertical", label: 'orientation="vertical"', description: "The groups sit in a row." },
    { key: "decorative", label: "decorative", description: "A screen reader skips the line." },
    {
      key: "unnamed",
      label: "unnamed groups",
      description: "Nothing but the line tells the groups apart.",
    },
  ],
  examples: [
    {
      label: "Delete the draft",
      description: "Names the group, then the button.",
      steps: [press("Draft > Delete"), deleted("Draft")],
    },
    {
      label: "Which Delete?",
      description: "Presses a name two buttons share.",
      steps: [press("Delete")],
    },
    {
      label: "Look for the line",
      description: "Asks for the separators on the page.",
      query: { kind: "separator" },
    },
    {
      label: "Unnamed groups",
      description: "Names a group that has no name.",
      settings: { unnamed: true },
      steps: [press("Draft > Delete")],
    },
  ],
  notes: [
    "An agent doesn't see a `Separator`: it isn't listed, a name given to it names nothing, and it groups nothing, `decorative` or not.",
    'Two buttons of one name need a `ref`, unless their groups are named: with `role="group"` and an `aria-label`, each is listed with its `section`, and `Draft > Delete` presses the right one.',
    "A labelled `<section>` and a `<fieldset>` with its `<legend>` give a `section` too. A heading doesn't.",
    "Under `data-agent-confirm` on one of them, the bridge's `allow` receives `step.confirm` for that one.",
  ],
  browserNotes: [
    "In Chrome, `Draft > Delete` pressed the right button with the groups in a labelled `<section>`, a `<section>` with `aria-labelledby` and a `<fieldset>` with its `<legend>`. In a `<section>` with only a heading it was refused.",
    "The line is 1 px in the border colour, horizontal or the height of its row. `Draft > Delete` pressed the right button, and an unnamed group was refused.",
    "Checked in dark, light, right to left, vertical and at 390 px, where nothing scrolls sideways. Not checked: a screen reader.",
  ],
  code: separatorCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/separator/separator.bench");
    return { default: bench.SeparatorBench };
  }),
};

export { separator };

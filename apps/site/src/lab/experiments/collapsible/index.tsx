import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { collapsibleCode } from "@/lab/experiments/collapsible/collapsible.code";

const ref = "Delivery options";

const collapsible: Experiment = {
  id: "collapsible",
  name: "Collapsible",
  confirm: "Changes the delivery options",
  controls: [
    {
      key: "keepMounted",
      label: "keepMounted",
      description: "The closed panel stays in the page, hidden, and keeps what was typed.",
    },
    {
      key: "findable",
      label: "hiddenUntilFound",
      description: "The browser's find in page can match the closed panel and open it.",
    },
    { key: "disabled", label: "disabled", description: "The trigger can't open or close it." },
  ],
  examples: [
    {
      label: "Open it",
      description: "Opens the panel.",
      steps: [{ ref, action: "setOpen", args: [true] }],
    },
    {
      label: "Open, then close it",
      description: "Opens the panel, then closes it.",
      steps: [
        { ref, action: "setOpen", args: [true] },
        { ref, action: "setOpen", args: [false] },
      ],
    },
    {
      label: "Press the trigger",
      description: "Presses the trigger, as a person would.",
      steps: [{ ref, action: "press" }],
    },
    {
      label: "Write a note",
      description: "Writes in the panel, then checks it.",
      steps: [
        { ref: "Delivery note", action: "setValue", args: ["Leave it with the front desk"] },
        { ref: "Delivery note", action: "expect", args: ["Leave it with the front desk"] },
      ],
    },
    {
      label: "Look behind the trigger",
      description: "Reads what the closed panel holds.",
      settings: { keepMounted: true },
      query: { text: "Delivery note", closed: true },
    },
  ],
  notes: [
    "The agent sees one `collapsible`, named by its trigger's text, with `setOpen` and `press`, and its `open` state. `setOpen` takes `true` or `false`: anything else fails, and so does a step with no argument. `open`, `close` and `toggle` also run, but the snapshot doesn't list them (ui-sdk 0.1.0-beta.20).",
    "`setOpen` to the state it is already in succeeds and calls `onOpenChange` with nothing.",
    'The app sees each change with `source: "agent"`.',
    "When the app cancels a change, `setOpen` and `toggle` fail the step (`didn't take`), unlike the Accordion's `open`.",
    "While `disabled`, the entry offers no action: a step fails with `takes: nothing`, and so does a step on the panel's field.",
    "A step on a field in a closed panel opens the panel first, whether or not it is `keepMounted`. If the panel can't open (disabled, canceled, or marked with `data-agent-confirm`), the field stays out of reach.",
    "`data-agent-confirm` on the `Collapsible` covers the panel's field: a step on it, or `setOpen` to open it, waits for a person.",
    "Without `keepMounted`, the closed panel's field isn't on the page: a step reaches it by opening the panel, and fails with `No component` when the panel can't open.",
  ],
  browserNotes: [
    "In Chrome, a step on a field in a closed `keepMounted` panel opens the panel before changing it, and leaves it closed and untouched while disabled or marked. The jsdom tests change that field without opening the panel, so none covers it.",
    'With `hiddenUntilFound`, the closed panel is `hidden="until-found"` once the page has hydrated, and its `beforematch` event opens it.',
    "The panel opens and closes in one continuous height animation with the caret turning by itself. A focused field's ring isn't clipped on any side.",
    "The trigger's keyboard focus is a 3 px ring plus a 50 % inner line in light and dark: `dark:inset-ring-input` overrode the inner line until the component set it back.",
    "In right to left the caret and the text swap sides by themselves. Enter and Space toggle it, and focus stays on the trigger.",
  ],
  code: collapsibleCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/collapsible/collapsible.bench");
    return { default: bench.CollapsibleBench };
  }),
};

export { collapsible };

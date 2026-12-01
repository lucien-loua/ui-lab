import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { timelineCode } from "@/lab/experiments/timeline/timeline.code";

const ref = "Order status";

const timeline: Experiment = {
  id: "timeline",
  name: "Timeline",
  confirm: "Advances the order",
  controls: [
    {
      key: "plain",
      label: "no status",
      description: "The events have no status: a list of dated events.",
    },
    { key: "loop", label: "loop", description: "The arrow keys wrap from the last event." },
  ],
  examples: [
    {
      label: "Advance the order",
      description: "Presses Advance order. The current event moves, and the step reports nothing.",
      steps: [{ ref: "Advance order", action: "press" }],
    },
    {
      label: "Reset it",
      description: "Presses Reset, which goes back to Packed.",
      steps: [{ ref: "Reset", action: "press" }],
    },
    {
      label: "Focus an event",
      description: "Asks to move focus to an event, which only a person can. The run ends failed.",
      steps: [{ ref, action: "focus", args: ["shipped"] }],
    },
    {
      label: "Expect an event",
      description: "Asks to check the timeline with expect, which reads null. The run ends failed.",
      steps: [{ ref, action: "expect", args: ["Shipped"] }],
    },
    {
      label: "Read the timeline",
      description: "Finds it by its label, with every event and its time.",
      query: { within: ref },
    },
    {
      label: "Find an event",
      description: "Keeps the events that match a text.",
      query: { within: ref, text: "Shipped" },
    },
    {
      label: "By kind",
      description: "Finds every timeline on the page.",
      query: { kind: "timeline" },
    },
  ],
  notes: [
    "An agent sees a `timeline` with no action, named by its label. Its `text` lists the title and the description of every event, in order: the time of an event isn't in it.",
    "`query` with `within` lists the events as `items`, each with the `value` that names it and a `label` that holds its title, its time and its description. With `text`, it keeps the events that match.",
    "The status isn't read: `complete`, `current` and `upcoming` are on the events for a person, with `aria-current=\"step\"` on the current one, but the entry and the items read the same when the current event moves. An agent can't tell which step an order is at.",
    "A press that advances the order reports nothing: its step reads `Pressed` with no change, and `values` stays empty.",
    "There is nothing to focus or press on an event: `focus` fails with `takes no focus now`, and `expect` reads `null` for any text.",
    "Without a status, it is the same list of dated events. Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the four events are 80 px high, 56 px for the last, with the marker and the connector on the same axis (515 px). The current event holds the only tab stop; ArrowDown moves to the next event and End to the last, and the focused event shows a 3 px ring with a 1 px inner line, which it didn't before: the browser drew its own outline.",
    "The lab's `Advance the order` example moves the current event from Packed to Shipped in about 75 ms, `Expect an event` fails with `is null`, and `Focus an event` fails with `takes no focus now`.",
    "In right to left the markers and the connector sit on the right and the text aligns right. At 390 px the timeline stays 288 px wide and nothing scrolls sideways.",
    'The wrapper lays events out vertically only: with `orientation="horizontal"` the connectors stay vertical and the events overflow the column, so the lab doesn\'t offer it.',
    "Not checked: the light theme, a touch screen, and `loop`.",
  ],
  code: timelineCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/timeline/timeline.bench");
    return { default: bench.TimelineBench };
  }),
};

export { timeline };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { dateInputCode } from "@/lab/experiments/date-input/date-input.code";

const ref = "Check-in";
const setDate = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const dateInput: Experiment = {
  id: "date-input",
  name: "Date Input",
  confirm: "Changes the check-in date",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its date and refuses changes." },
    { key: "required", label: "required", description: "The form needs a date." },
    {
      key: "time",
      label: 'granularity="minute"',
      description: "The date has a time, down to the minute.",
    },
    {
      key: "limits",
      label: "min and max",
      description: "Only 2026 is valid. A date outside it marks the input invalid.",
    },
    {
      key: "weekends",
      label: "unavailable",
      description: "Saturdays and Sundays are invalid.",
    },
  ],
  examples: [
    {
      label: "Set a date",
      description: "Sets the date as an ISO string.",
      steps: [setDate("2026-07-04"), { ref, action: "expect", args: ["2026-07-04"] }],
    },
    {
      label: "Type a date",
      description: "Sets a date written in the field's language, which the agent can't use.",
      steps: [setDate("07/04/2026")],
    },
    {
      label: "An impossible date",
      description: "Asks for February 30. The run ends failed.",
      steps: [setDate("2026-02-30")],
    },
    {
      label: "Clear it",
      description: "Empties the date.",
      steps: [{ ref, action: "clear" }],
    },
    {
      label: "Outside the range",
      description: "Sets a date before the minimum: it goes in, and the input turns invalid.",
      settings: { limits: true },
      steps: [setDate("2025-12-31")],
    },
    {
      label: "A weekend",
      description: "Sets a Saturday: it goes in, and the input turns invalid.",
      settings: { weekends: true },
      steps: [setDate("2026-06-20")],
    },
    {
      label: "Set a date and time",
      description: "Sets both, down to the minute.",
      settings: { time: true },
      steps: [setDate("2026-07-04T09:15")],
    },
    {
      label: "A date with no time",
      description: "Sets a date on an input that has a time: the time becomes midnight.",
      settings: { time: true },
      steps: [setDate("2026-07-04")],
    },
    {
      label: "Read the input",
      description: "Finds it by its label, with its limits.",
      query: { within: ref },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label, with its ISO date and `setValue` and `clear`. The segments aren't listed: an agent sets the whole date.",
    'An agent\'s `setValue` takes an ISO date, and `onValueChange` then receives `details.source === "agent"`. The form submits the ISO date. `null` and `clear` empty it.',
    "`setValue` fails and keeps the date for a date written in the field's language (`07/04/2026`), for text, for an impossible date (`2026-02-30`), for a number and for a list.",
    "Unlike Date Picker, `min`, `max` and `unavailable` don't refuse the agent: a date before the minimum or on a Saturday goes in with `ok: true`, and the input turns invalid (`data-invalid`). The snapshot lists `min` and `max` but doesn't say it is invalid: check the date against them.",
    "With a time granularity it takes `2026-07-04T09:15`, fails for an hour like `25:00`, and gives a date with no time midnight (`T00:00`). Without one, a date and time keeps only the date.",
    "While it is `disabled` or `readOnly`, it offers no action, and `setValue` fails with `takes no setValue now`. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the date stays.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    'In Chrome, each segment is an `<input size="2">` the browser makes about 23 px wide, with the text on the left, so the slashes sat unevenly between the parts. `DateInput` now renders its segments through `DateInputSegment`, which sets their width in characters: month and day 20.8 px, year 37.6 px and 8.4 px for a slash, with the text centred.',
    "Typing `062020` fills the month, the day and the start of the year, moving on as each part fills, and a Saturday or a date outside 2026 turns the box red. The lab's `Outside the range` example sets `2025-12-31` and the input turns invalid, with the form still submitting it.",
    "With a time the field reads `07/04/2026, 12:00 AM`, which is what `A date with no time` gives. In right to left an en-US date reads `PM 30:02, 2026/15/06` from the right: the parts keep their order and the line is mirrored. At 390 px the field stays 256 px wide, its content 254 px, and nothing scrolls sideways.",
    "Not checked: the dark theme, a touch screen, stepping a part with the arrow keys, and typing P or A for AM and PM.",
  ],
  code: dateInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/date-input/date-input.bench");
    return { default: bench.DateInputBench };
  }),
};

export { dateInput };

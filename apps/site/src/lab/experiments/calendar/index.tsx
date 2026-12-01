import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { calendarCode } from "@/lab/experiments/calendar/calendar.code";

const ref = "Booking date";
const pick = (value: unknown) => ({ ref, action: "setValue", args: [value] });
const booked = (value: string) => ({ ref: "Booked", action: "expect", args: [value] });

const calendar: Experiment = {
  id: "calendar",
  name: "Calendar",
  confirm: "Books the date",
  controls: [
    { key: "range", label: 'mode="range"', description: "A start and an end date." },
    { key: "multiple", label: 'mode="multiple"', description: "Any number of dates." },
    {
      key: "limits",
      label: "min and max",
      description: "Only October 5 to November 20, 2026 can be picked.",
    },
    {
      key: "weekends",
      label: "unavailable",
      description: "Saturdays and Sundays can't be picked.",
    },
    {
      key: "deselectable",
      label: "deselectable",
      description: "Pressing the picked date again clears it.",
    },
    { key: "disabled", label: "disabled", description: "Nothing can be picked or focused." },
    { key: "readOnly", label: "readOnly", description: "Dates can be seen but not picked." },
  ],
  examples: [
    {
      label: "Book October 20",
      description: "Picks a date by its ISO string.",
      steps: [pick("2026-10-20"), booked("2026-10-20")],
    },
    {
      label: "A date in another month",
      description: "Picks December 25. The calendar stays on October.",
      steps: [pick("2026-12-25")],
    },
    {
      label: "Show December",
      description: "Turns the calendar to December.",
      steps: [{ ref, action: "setMonth", args: ["2026-12"] }],
    },
    {
      label: "Past the maximum month",
      description: "Turns the calendar to January 2027, beyond the maximum.",
      settings: { limits: true },
      steps: [{ ref, action: "setMonth", args: ["2027-01"] }],
    },
    {
      label: "A weekend",
      description: "Asks for a Saturday. The run ends failed.",
      settings: { weekends: true },
      steps: [pick("2026-10-17")],
    },
    {
      label: "Book a range",
      description: "Picks a start and an end together.",
      settings: { range: true },
      steps: [pick(["2026-10-19", "2026-10-23"])],
    },
    {
      label: "Book two dates",
      description: "Picks a list of dates.",
      settings: { multiple: true },
      steps: [pick(["2026-10-19", "2026-10-21"])],
    },
    {
      label: "Read the calendar",
      description: "Finds it by its label, with its month and value.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `calendar` named by its `aria-label`, with its `value`, the `month` shown, `min` and `max` when set, and `setValue`, `setMonth`, `previous` and `next`. No day is listed or pressable: `query` returns no `items`, and there is no `press` or `focus`.",
    '`setValue` takes an ISO date, and `onValueChange` then receives `details.source === "agent"`. It fails for a date written in a language (`10/21/2026`), an impossible one, a number, a date outside `min` and `max` and an `unavailable` one, without asking the app. `null` empties it.',
    "Setting a date of another month keeps the calendar on the month it shows. `setMonth` takes an ISO month and refuses anything else.",
    "`next` and `previous` stop at the months of `min` and `max`, with `changed nothing`. `setMonth` goes beyond them, to a month where no day can be picked.",
    "A range takes `[start, end]` in order, in one step: one date, a list of one or reversed ends fail, and so does a range that holds an unavailable date. A list of dates is sorted and its repeats dropped; one date becomes a list. In single mode a list of one date is taken.",
    "Setting the picked date again reads `ok: true` with `result: false`, even with `deselectable`: use `null` to clear.",
    "While `disabled` or `readOnly`, it offers no action, not even to turn the month, though a person can turn a read-only calendar's months. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take`.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the calendar is 240 px wide with 32 px square days, and the same at 390 px with nothing scrolling sideways. It stretches if its container is wider than it, which makes the days oblong: give it its own width.",
    "A focused day shows a 3 px ring and a 1 px inner line, in the page colour on a selected day: the inner line was missing. ArrowRight moves to the next day and Enter picks it. A range fills the days between its ends.",
    "With `min` and `max`, the lab's `Past the maximum month` example ends `ok` and shows January 2027, where no day can be picked. With `readOnly`, a person's press on Next turns the month.",
    "In right to left the week runs from the right and the arrows turn around.",
    "Not checked: the light theme, a touch screen, two months, and the month and year selects.",
  ],
  code: calendarCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/calendar/calendar.bench");
    return { default: bench.CalendarBench };
  }),
};

export { calendar };

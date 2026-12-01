import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { datePickerCode } from "@/lab/experiments/date-picker/date-picker.code";

const ref = "Due date";
const setDate = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const datePicker: Experiment = {
  id: "date-picker",
  name: "Date Picker",
  confirm: "Changes the due date",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its date and refuses changes." },
    { key: "required", label: "required", description: "The form needs a date." },
    { key: "range", label: 'mode="range"', description: "A start and an end date, in two inputs." },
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
    { key: "clear", label: "clear button", description: "Adds a button that empties it." },
  ],
  examples: [
    {
      label: "Pick a date",
      description: "Sets the date as an ISO string.",
      steps: [setDate("2026-10-20"), { ref, action: "expect", args: ["2026-10-20"] }],
    },
    {
      label: "Type a date",
      description: "Sets a date written in the field's language, which the agent can't use.",
      steps: [setDate("10/21/2026")],
    },
    {
      label: "Before the minimum",
      description: "Asks for a date before October 5.",
      settings: { limits: true },
      steps: [setDate("2026-10-01")],
    },
    {
      label: "A weekend",
      description: "Asks for a Saturday.",
      settings: { weekends: true },
      steps: [setDate("2026-10-17")],
    },
    {
      label: "Clear it",
      description: "Picks a date, then empties it.",
      settings: { clear: true },
      steps: [setDate("2026-10-20"), { ref, action: "clear" }],
    },
    {
      label: "Pick a range",
      description: "Sets both ends at once on the start input.",
      settings: { range: true },
      steps: [
        {
          ref: "Start date",
          action: "setValue",
          args: [["2026-10-20", "2026-10-25"]],
        },
      ],
    },
    {
      label: "Only the start",
      description: "Sets one date in range mode.",
      settings: { range: true },
      steps: [{ ref: "Start date", action: "setValue", args: ["2026-10-20"] }],
    },
    {
      label: "Open the calendar",
      description: "Opens the popup.",
      steps: [{ ref, action: "setOpen", args: [true] }],
    },
    {
      label: "Next month",
      description: "Opens the calendar and turns to November.",
      steps: [
        { ref, action: "setOpen", args: [true] },
        { ref, action: "next" },
      ],
    },
    {
      label: "Go to December",
      description: "Opens the calendar and shows December 2026.",
      steps: [
        { ref, action: "setOpen", args: [true] },
        { ref, action: "setMonth", args: ["2026-12"] },
      ],
    },
    {
      label: "Read the calendar",
      description: "Finds the picker by its label. Run Open the calendar first to see its month.",
      query: { within: ref },
    },
    {
      label: "By kind",
      description: "Finds every date picker on the page.",
      query: { kind: "date-picker" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its input's label, with `setOpen`, `setValue`, `clear`, `setMonth`, `previous` and `next`.",
    'An agent\'s `setValue` takes an ISO date, and `onValueChange` then receives `details.source === "agent"`. The field shows it in its language (`10/20/2026`) and the form submits the ISO date. `null` empties it.',
    "`setValue` fails and keeps the date for a date written in the field's language (`10/21/2026`), for text that isn't a date, for an impossible date (`2026-02-30`) and for a number: the typed formats are for a person.",
    "`min` and `max` are listed in the snapshot, and `setValue` fails outside them. `setValue` also fails for an `unavailable` date, here a Saturday. In both cases the app's `onValueChange` is never asked.",
    "In range mode there is one component, named by the start input, and it takes both ends at once: `setValue` with `[start, end]`. A single date fails, and the end input has no component of its own, so the agent doesn't see the `End date` label.",
    "While it is `disabled` or `readOnly`, it offers no action, and `setValue` fails with `takes no setValue now`. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the date stays.",
    "Open, it gains `press`, which finds only `Previous month` and `Next month`. `next` and `setMonth` with an ISO month turn the calendar, and a month that isn't one is refused. No day is listed or pressable: an agent picks a date with `setValue`.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, typing `10/21/2026` and pressing Enter keeps the text and submits `2026-10-21`. Typing `oct soon` and pressing Enter marks the field `aria-invalid` with the message `Enter a valid date.`, draws a red edge, and leaves the submitted date as it was.",
    'The calendar renders 35 day cells (`td` with `role="gridcell"`), and the agent still gets only `Previous month` and `Next month` from `act()` and `query()`. The query lists no `items`, and says they show while it is open.',
    "The input, the clear button and the trigger sit in one `InputGroup` (32 px high, the input's own height), with 24 px ghost buttons inside it, 4 px from the top, the bottom and the end of the group. The group draws the focus ring (a 1 px inner line and a 3 px ring at 50 %) and the red edge of an invalid date, and the input inside draws neither.",
    "The picker hugs its content, with a minimum of `min-w-60`, the calendar's own width: 240 px for one date, and 280 px for a range, whose two inputs are 92 px (`11ch`) each. The popover takes the field's width (`min-w-(--anchor-width)`), so the two always match, and a range's grid stretches to fill it.",
    "In right to left the buttons move to the left of the group, the week starts on Saturday and the days run right to left. At 390 px the calendar stays inside the frame (51 to 291 px) and nothing scrolls sideways.",
    "Not checked: the light theme, the keyboard through the calendar's grid, and the `presentation` sheet on a touch screen.",
  ],
  code: datePickerCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/date-picker/date-picker.bench");
    return { default: bench.DatePickerBench };
  }),
};

export { datePicker };

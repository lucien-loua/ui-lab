import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { timeInputCode } from "@/lab/experiments/time-input/time-input.code";

const ref = "Meeting time";
const setTime = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const timeInput: Experiment = {
  id: "time-input",
  name: "Time Input",
  confirm: "Changes the meeting time",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its time and refuses changes." },
    { key: "required", label: "required", description: "The form needs a time." },
    {
      key: "clock24",
      label: "hourCycle={24}",
      description: "A 24-hour clock instead of AM and PM.",
    },
    {
      key: "seconds",
      label: 'granularity="second"',
      description: "The time has seconds.",
    },
    {
      key: "limits",
      label: "min and max",
      description: "Only 9:00 to 17:30 is valid. A time outside it marks the input invalid.",
    },
  ],
  examples: [
    {
      label: "Set a time",
      description: "Sets the time on a 24-hour clock.",
      steps: [setTime("14:45"), { ref, action: "expect", args: ["14:45"] }],
    },
    {
      label: "Type a time",
      description: "Sets a time written with AM or PM, which the agent can't use.",
      steps: [setTime("2:45 PM")],
    },
    {
      label: "An impossible time",
      description: "Asks for 25:00. The run ends failed.",
      steps: [setTime("25:00")],
    },
    {
      label: "Seconds without seconds",
      description: "Sets seconds on an input that has none: they are dropped.",
      steps: [setTime("14:45:30")],
    },
    {
      label: "Clear it",
      description: "Empties the time.",
      steps: [{ ref, action: "clear" }],
    },
    {
      label: "Outside the range",
      description: "Sets 8:00, before the minimum: it goes in, and the input turns invalid.",
      settings: { limits: true },
      steps: [setTime("08:00")],
    },
    {
      label: "Set seconds",
      description: "Sets a time with seconds.",
      settings: { seconds: true },
      steps: [setTime("14:45:30")],
    },
    {
      label: "A time with no seconds",
      description: "Sets a time on an input that has seconds: they become 00.",
      settings: { seconds: true },
      steps: [setTime("14:45")],
    },
    {
      label: "Read the input",
      description: "Finds it by its label, with its limits.",
      query: { within: ref },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label, with its time and `setValue` and `clear`. The segments aren't listed: an agent sets the whole time.",
    'An agent\'s `setValue` takes a 24-hour time, `14:45`, whatever clock the input shows, and `onValueChange` then receives `details.source === "agent"`. The form submits it as `14:45`. `null` and `clear` empty it.',
    "`setValue` fails and keeps the time for a time written with AM or PM (`2:45 PM`), an impossible one (`25:00`, `14:60`), an hour alone, and a number. A date and time like `2026-07-04T10:00` is taken, and only its time, `10:00`, is kept.",
    "Seconds are dropped when the input has none (`14:45:30` gives `14:45`), and filled with `00` when it has them (`14:45` gives `14:45:00`).",
    "Like Date Input, `min` and `max` don't refuse the agent: a time outside them goes in with `ok: true`, and the input turns invalid (`data-invalid`). The snapshot lists them in full, `09:00:00` for `09:00`, without saying it is invalid.",
    "While it is `disabled` or `readOnly`, it offers no action, and `setValue` fails with `takes no setValue now`. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the time stays.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, `TimeInput` now renders its segments through `TimeInputSegment`: the hour, minute and second are 20.8 px wide, the colons 8.4 px, and the space before AM keeps its 8.4 px with `whitespace-pre`, where it collapsed to nothing.",
    "Typing `0800` into the hour fills the hour and minute, and with 9:00 as the minimum the box turns red. The lab's `Set a time` example sets `14:45`, shown as `02:45 PM`, `An impossible time` fails, and `Outside the range` sets `08:00` and the input turns invalid.",
    "In right to left the parts read from the right, `09:30:15 AM` mirrored. At 390 px the field stays 256 px wide, its content 254 px, and nothing scrolls sideways.",
    "Not checked: the dark theme, a touch screen, stepping a part with the arrow keys, and typing P or A for AM and PM.",
  ],
  code: timeInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/time-input/time-input.bench");
    return { default: bench.TimeInputBench };
  }),
};

export { timeInput };

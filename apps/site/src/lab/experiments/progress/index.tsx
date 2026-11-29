import type { Experiment } from "@/lab/types";
import { ProgressBench } from "@/lab/experiments/progress/progress.bench";
import { progressCode } from "@/lab/experiments/progress/progress.code";

const ref = "Exporting video";

const progress: Experiment = {
  id: "progress",
  name: "Progress",
  confirm: "Starts the export",
  controls: [
    {
      key: "indeterminate",
      label: "value={null}",
      description: "While it runs, the progress is unknown.",
    },
    {
      key: "files",
      label: "getValueLabel",
      description: "A count of 12 files, read as `3 of 12 files`.",
    },
  ],
  examples: [
    {
      label: "Start the export",
      description: "Presses Start export. The step ends at once: the bar fills afterwards.",
      steps: [{ ref: "Start export", action: "press" }],
    },
    {
      label: "Reset it",
      description: "Presses Reset, which empties the bar.",
      steps: [{ ref: "Reset", action: "press" }],
    },
    {
      label: "Set the value",
      description: "Asks to set the bar's value, which only the app does. The run ends failed.",
      steps: [{ ref, action: "setValue", args: [50] }],
    },
    {
      label: "Expect a value",
      description: "Asks to check the value with expect, which reads null. The run ends failed.",
      steps: [{ ref, action: "expect", args: [0] }],
    },
    {
      label: "Read the bar",
      description: "Finds it by its label, with its value and limits. Run it again while it fills.",
      query: { within: ref },
    },
    {
      label: "By kind",
      description: "Finds every progress bar on the page.",
      query: { kind: "progress" },
    },
  ],
  notes: [
    "An agent sees a `progress` with its `value`, `min` and `max`, and no action: it can read the bar, never set it. `setValue` fails with `takes no setValue now`.",
    "The value is the raw number, not the percentage and not the text a screen reader hears: with `getValueLabel`, the page says `6 of 12 files` and the agent reads `6` of `12`. While it is unknown, the value is `null`.",
    "The step that starts the work ends at once, with `Pressed` and no change: the bar moves afterwards, and no step reports it. Read it again with `snapshot()` or `query`, as many times as needed, to see the value rise to its maximum.",
    "`expect` can't check it: it reads `null` for a bar that is at 0, at 60 or at 100, so `expect` fails with `is null, not 0` whatever the value. Read the value from the snapshot instead.",
    "While the work runs, the start button is disabled, so the agent has nothing to press until it is done. Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the indicator is as wide as the value: 142 px of a 288 px track at 6 of 12. The page reads `6 of 12 files` through `aria-valuetext` while the visible value shows `6`. While the progress is unknown, `aria-valuenow` is absent and the indicator pulses.",
    "The lab's `Start the export` example ends in about 60 ms with `1/1 steps`, and `Read the bar` returns `value: 100` once it is done. `Expect a value` fails with `is null, not 0`.",
    "In right to left the bar fills from the right and the label and buttons mirror. At 390 px the bar stays 288 px wide and nothing scrolls sideways.",
    "Not checked: the light theme, a touch screen, and a screen reader's announcement while the value rises.",
  ],
  code: progressCode,
  Bench: ProgressBench,
};

export { progress };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { ratingCode } from "@/lab/experiments/rating/rating.code";

const ref = "How was your stay?";
const rate = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const rating: Experiment = {
  id: "rating",
  name: "Rating",
  confirm: "Changes the rating",
  controls: [
    { key: "half", label: "step={0.5}", description: "Half stars count: 4.5 is a score." },
    {
      key: "deselectable",
      label: "deselectable",
      description: "Pressing the checked star clears the score.",
    },
    { key: "ten", label: "max={10}", description: "Ten stars instead of five." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    {
      key: "readOnly",
      label: "readOnly",
      description: "Shows a score of 4.2 that nobody can change.",
    },
    { key: "required", label: "required", description: "The form needs a score." },
  ],
  examples: [
    {
      label: "Rate four stars",
      description: "Sets the score to 4. The readout follows.",
      steps: [rate(4), { ref: "Your score", action: "expect", args: ["4 of 5"] }],
    },
    {
      label: "Rate 4.5",
      description: "Sets half a star. Without half stars it is refused, and the run ends failed.",
      steps: [rate(4.5)],
    },
    {
      label: "Rate 4.5 with half stars",
      description: "Sets half a star on a rating that has them.",
      settings: { half: true },
      steps: [rate(4.5)],
    },
    {
      label: "A score above the maximum",
      description: "Asks for 6 stars of 5. The run ends failed.",
      steps: [rate(6)],
    },
    {
      label: "A negative score",
      description: "Asks for -1 star. The run ends failed.",
      steps: [rate(-1)],
    },
    {
      label: "Clear the score",
      description: "Asks for null, which the agent can't set, even when it is deselectable.",
      settings: { deselectable: true },
      steps: [rate(null)],
    },
    {
      label: "Rate zero",
      description: "Sets 0: no star is checked, and the readout says `0 of 5`.",
      steps: [rate(0)],
    },
    {
      label: "Read the rating",
      description: "Finds it by its label, with its score and its maximum.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `rating` named by its `Field`'s label, which wins over an `aria-label`, with `setValue` only, its `max` and its score as text: `\"3\"`, not `3`. A press changes the app's readout in the same step, and the step lists both changes.",
    '`setValue` takes a number, or text that is one (`"4"` gives 4), and refuses other text, a list and `null`. A score above the maximum fails with `takes a number of 5 or less, not 6`.',
    "`setValue` refuses a score no star can show, with `didn't take`: `4.5` with whole stars, `4.3` with half stars, and `-1`.",
    "`0` is taken: it leaves no star checked, and the readout says `0 of 5`. `null` is refused even with `deselectable`, and there is no `clear`: an agent can't remove a score a person can.",
    "Setting the score it already has reads `ok: true` with `result: false`. A read-only rating shows a score such as `4.2` as text and offers no action, like a disabled one.",
    "When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the score stays. Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the five stars are 16 px, with 19 radios over them and one tab stop on the checked one. With half stars the arrow keys step by half: 3, 3.5, 4, then back to 3.5, and the readout follows each key.",
    "The lab's `Rate four stars` example ends in 46 ms with `2/2 steps` and `4 of 5`, `Rate 4.5` fails with `didn't take`, and `A score above the maximum` fails with `takes a number of 5 or less, not 6`. A step that fails with `didn't take` takes about a second to answer, where a score above the maximum took 23 ms.",
    "In right to left the stars fill from the right, and the readout `3 of 5` reads `of 5 3`. At 390 px the rating stays 256 px wide and nothing scrolls sideways.",
    "Not checked: the light theme, a touch screen, and the pointer preview over the stars.",
  ],
  code: ratingCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/rating/rating.bench");
    return { default: bench.RatingBench };
  }),
};

export { rating };

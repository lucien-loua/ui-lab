import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { sliderCode } from "@/lab/experiments/slider/slider.code";

const working = { disabled: false, readOnly: false, step: false };

const slider: Experiment = {
  id: "slider",
  name: "Slider",
  confirm: "Changes the budget",
  controls: [
    { key: "step", label: "step={10}", description: "The volume moves in tens." },
    { key: "disabled", label: "disabled", description: "Can't be focused or moved." },
    { key: "readOnly", label: "readOnly", description: "Focusable, but nothing moves it." },
  ],
  examples: [
    {
      label: "Set the volume",
      description: "Sets one value and checks the slider.",
      settings: working,
      steps: [
        { ref: "Volume", action: "setValue", args: [70] },
        { ref: "Volume", action: "expect", args: [70] },
      ],
    },
    {
      label: "Set a range",
      description: "Both ends go in one list.",
      settings: working,
      steps: [{ ref: "Budget", action: "setValue", args: [[300, 800]] }],
    },
    {
      label: "Out of bounds",
      description: "Refused, with the bounds.",
      settings: working,
      steps: [{ ref: "Volume", action: "setValue", args: [150] }],
    },
    {
      label: "Between steps",
      description: "Moves to the nearest step, and the step fails.",
      settings: { ...working, step: true },
      steps: [{ ref: "Volume", action: "setValue", args: [73] }],
    },
    {
      label: "Half a range",
      description: "One number for a range: refused.",
      settings: working,
      steps: [{ ref: "Budget", action: "setValue", args: [300] }],
    },
    { label: "Read the sliders", description: "Lists them.", query: { kind: "slider" } },
    {
      label: "Read what was saved",
      description: "Run it after a change, in its own call.",
      query: { text: "Last save" },
    },
  ],
  notes: [
    "A slider is one component with `setValue`, named by its Field's label, and the snapshot gives `value`, `min`, `max` and `step`. A range's thumbs aren't components: set both ends on the slider, as one list.",
    "`onValueCommit` runs once for an agent's change, so an app that saves on commit saves it. It runs just after the step: an `expect` on what the app saved, in the same call, comes too early. Read it in the next call.",
    "A number outside `min` and `max` is refused. One between steps moves to the nearest step and the step fails, saying where it is. Text that starts with a number is read as that number.",
    "Ends given in reverse are sorted. Ends closer than `minStepsBetweenThumbs` move apart, and the step fails with the value it holds.",
    "A range takes one number for each thumb: text, or a list of another length, fails the step. On a single slider, `null` sets the minimum and a list sets its first value. ui-sdk hands an object to `onValueChange` as `NaN` (vercel-labs/ui#1653): this `Slider` keeps it from the app, and the step fails.",
    "There is no `increment`: send the number you want. A disabled or read-only slider takes no action.",
    "`data-agent-confirm` goes on the Field of the slider whose change needs a person.",
  ],
  browserNotes: [
    "The unfilled track is at 3:1 on the page, so the whole scale shows, in light and dark.",
    "A thumb is 12 px with a 24 px target around it. Arrow keys move the focused thumb, which shows its ring.",
    "In right to left the sliders fill from the right. The values keep their own order. At 390 px nothing scrolls sideways.",
  ],
  code: sliderCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/slider/slider.bench");
    return { default: bench.SliderBench };
  }),
};

export { slider };

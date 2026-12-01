import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { carouselCode } from "@/lab/experiments/carousel/carousel.code";

const ref = "Featured products";
const setPage = (value: unknown) => ({ ref, action: "setPage", args: [value] });
const showing = (value: string) => ({ ref: "Showing", action: "expect", args: [value] });

const carousel: Experiment = {
  id: "carousel",
  name: "Carousel",
  confirm: "Moves the carousel",
  controls: [
    { key: "loop", label: "loop", description: "Next on the last page goes to the first." },
    { key: "twoUp", label: "slidesPerPage={2}", description: "Two slides to a page." },
    { key: "disabled", label: "disabled", description: "It stops being a carousel." },
  ],
  examples: [
    {
      label: "Go to page 3",
      description: "Pages to the third slide.",
      steps: [setPage(3), showing("Page 3, still")],
    },
    {
      label: "Next and previous",
      description: "Moves forward, then back.",
      steps: [
        { ref, action: "next" },
        { ref, action: "previous" },
      ],
    },
    {
      label: "Past the end",
      description: "Asks for page 99 of five.",
      steps: [setPage(99)],
    },
    {
      label: "Rotate",
      description: "Starts the rotation.",
      steps: [{ ref, action: "play" }],
    },
    {
      label: "Stop rotating",
      description: "Starts the rotation, then pauses it.",
      steps: [{ ref, action: "play" }, { ref, action: "pause" }, showing("Page 1, still")],
    },
    {
      label: "Read the slides",
      description: "Lists the slides.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `carousel` named by its `aria-label`, with its `page`, whether it is `playing`, and `setPage`, `next`, `previous`, `setPlaying`, `play` and `pause`. `query` with `within` lists every slide. There is no `press` for an indicator.",
    '`play`, `pause` and `setPlaying` reach `onPlayingChange` with `details.source === "agent"`. `setPlaying` takes only `true` or `false`, and `setPage` refuses text that isn\'t a number, and `null`.',
    "`expect` reads `null`, so it can't check the page: read `page` from the snapshot.",
    "While `disabled`, it offers no action. When the app cancels the agent's change with `details.cancel()`, the step fails.",
    "Under `data-agent-confirm` on the `Carousel`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    'jsdom lays nothing out, so paging was checked in Chrome. `next`, `previous` and `setPage` scroll the slides, and a number in text such as `"4"` works.',
    "`setPage` out of range fails and still moves to the nearest page: `99` gives `took 5, not 99` with page 5 shown, and `0` goes to 1. `next` on the last page and `previous` on the first fail with `changed nothing`. With `loop` they wrap around.",
    "Left alone, ui-sdk's `setPage` takes `2.5`: the step reads ok, the page reads 2.5 and the slides don't move. This `Carousel`, which cancels a page that isn't a whole number from an agent, fails the step (vercel-labs/ui#1652).",
    "With two slides to a page, `setPage(3)` works and `setPage(4)` fails with `didn't take`. After `play`, the page advanced by itself and `pause` kept it.",
    "The previous and next buttons are 32 px, the indicators 8 px squares with a 24 px target. The viewport and the buttons show a 3 px ring and a 1 px inner line, which the viewport lacked and the buttons' dark border replaced.",
    "In right to left the slides run from the right and the arrows turn around. At 390 px the carousel stays inside the frame (35 to 355 px) and nothing scrolls sideways.",
    "Not checked: the light theme, a touch swipe or a mouse drag, and the pause on hover.",
  ],
  code: carouselCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/carousel/carousel.bench");
    return { default: bench.CarouselBench };
  }),
};

export { carousel };

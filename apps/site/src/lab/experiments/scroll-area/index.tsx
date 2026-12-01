import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { scrollAreaCode } from "@/lab/experiments/scroll-area/scroll-area.code";

const ref = "Release notes";
const press = (name: string) => ({ ref: name, action: "press" });
const accepted = (value: string) => ({ ref: "Accepted", action: "expect", args: [value] });

const scrollArea: Experiment = {
  id: "scroll-area",
  name: "Scroll Area",
  confirm: "Uses the release notes",
  controls: [
    {
      key: "gated",
      label: "Accept after the end",
      description: "The button waits until the end was reached.",
    },
  ],
  examples: [
    {
      label: "Read the area",
      description: "Asks what the area holds.",
      query: { within: ref },
    },
    {
      label: "Scroll to the end",
      description: "Asks the area itself to scroll.",
      steps: [{ ref, action: "scrollToEnd" }],
    },
    {
      label: "Press below the fold",
      description: "Presses a button that is out of view.",
      steps: [press("Accept"), accepted("Yes")],
    },
    {
      label: "Accept too early",
      description: "Presses Accept before the end was reached.",
      settings: { gated: true },
      steps: [press("Accept")],
    },
    {
      label: "Jump to the end",
      description: "Scrolls with the button.",
      settings: { gated: true },
      steps: [press("Jump to end")],
    },
  ],
  notes: [
    "An agent sees a `scroll-area` named by the viewport's `aria-label`, with no action and none of its text: `query` finds nothing in it. Give an agent what it has to read some other way.",
    "It can't scroll the area. Left alone, ui-sdk's `ScrollAreaScrollToEnd` isn't listed (vercel-labs/ui#1655). This one is also a `button` to an agent, with `press`.",
    "A button in the area can be pressed by an agent whether or not it is in view. Disable what must wait until the end was reached.",
    "Under `data-agent-confirm` on the `ScrollArea`, the bridge's `allow` receives `step.confirm` for the buttons inside.",
  ],
  browserNotes: [
    "Pressing Accept from the top worked and left the area at the top. A disabled Accept was refused.",
    "A press on Jump to end scrolled to the end, which enabled a gated Accept, and the button then left the agent's list. In the same call, Accept was still disabled: send it in a second call.",
    "An area restored at its end after a reload sent no scroll event, and a gate read from scrolling stayed shut: the bench watches the end instead.",
    "The viewport is a Tab stop while nothing in it can take focus. The thumb, in `foreground/45`, replaces one in the border colour. Jump to end is opaque, where the text showed through it.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: touch, a screen reader, a horizontal area and `stickToEnd`.",
  ],
  code: scrollAreaCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/scroll-area/scroll-area.bench");
    return { default: bench.ScrollAreaBench };
  }),
};

export { scrollArea };

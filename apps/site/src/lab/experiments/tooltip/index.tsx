import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { tooltipCode } from "@/lab/experiments/tooltip/tooltip.code";

const add = "Add to library";

const tooltip: Experiment = {
  id: "tooltip",
  name: "Tooltip",
  confirm: "Saves to the library",
  controls: [
    {
      key: "shortcut",
      label: "shortcut",
      description: "The tooltip shows Ctrl+Shift+L, and the button announces it.",
    },
    {
      key: "blocked",
      label: 'aria-disabled="true"',
      description: "The button does nothing, and its tooltip says what's missing.",
    },
    {
      key: "quiet",
      label: "disabled tooltip",
      description: "The tooltip never opens, and the button keeps working.",
    },
  ],
  examples: [
    {
      label: "Open it",
      description: "Opens the tooltip and reads its text.",
      steps: [{ ref: add, action: "setOpen", args: [true] }],
    },
    {
      label: "Close it",
      description: "Opens the tooltip, then closes it.",
      steps: [
        { ref: add, action: "setOpen", args: [true] },
        { ref: add, action: "setOpen", args: [false] },
      ],
    },
    {
      label: "Press the button",
      description: "Presses the button the tooltip names.",
      steps: [{ ref: add, action: "press" }],
    },
    {
      label: "Read why it's blocked",
      description: "Opens the tooltip of a button that does nothing, and reads why.",
      settings: { blocked: true },
      steps: [{ ref: add, action: "setOpen", args: [true] }],
    },
    {
      label: "Press a blocked button",
      description: "Presses a button marked aria-disabled.",
      settings: { blocked: true },
      steps: [{ ref: add, action: "press" }],
    },
    {
      label: "Open a disabled tooltip",
      description: "Opens a tooltip that is disabled for a person.",
      settings: { quiet: true },
      steps: [{ ref: add, action: "setOpen", args: [true] }],
    },
    {
      label: "By kind",
      description: "Finds every tooltip on the page.",
      query: { kind: "tooltip" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists a `tooltip`, named by its trigger's `aria-label`, with `setOpen` and `press`, and no text while it is closed.",
    '`setOpen` takes `true` or `false` and refuses anything else, and `onOpenChange` receives `details.source === "agent"`. Opening it adds `text` to the entry and to the step\'s `open`, so an agent reads the tooltip: that is how it learns why a button does nothing.',
    "`press` without a text presses the trigger the tooltip names, and a text fails with `Buttons: none`. It closes the tooltip, so `setOpen` can open it again.",
    "A trigger marked `aria-disabled` refuses `press` with `is disabled now`, while `setOpen` still opens its explanation.",
    "The agent doesn't read the shortcut: `text` leaves it out, and the trigger's `aria-keyshortcuts` isn't in the snapshot.",
    "Left alone, ui-sdk lets an agent open a tooltip with `disabled`, which never opens for a person (vercel-labs/ui#1656). This `Tooltip` cancels that, without telling the app's `onOpenChange`: the step fails, and the button keeps working.",
    "When the app cancels the agent's opening with `details.cancel()`, `setOpen` fails with `didn't take` and the tooltip stays closed.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the tooltip opens on hover and on keyboard focus: Tab reaches the button, the tooltip shows, and Escape closes it while focus stays on the button. It sits 4 px above the button with its centre on the button's, and shows `Add to library` and, with the shortcut, `⌘⇧L` on a Mac.",
    "In right to left it keeps the button's centre, with the shortcut before the text. At 390 px nothing scrolls sideways.",
    "The lab's `Read why it's blocked` example reads `Sign in to save to your library`, `Press a blocked button` fails with `is disabled now`, and `Open a disabled tooltip` fails with `didn't take`.",
    "Not checked: the dark theme, a touch screen (where a tap only presses the button), and the shortcut's keys running the action.",
  ],
  code: tooltipCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/tooltip/tooltip.bench");
    return { default: bench.TooltipBench };
  }),
};

export { tooltip };

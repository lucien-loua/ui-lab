import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { toastCode } from "@/lab/experiments/toast/toast.code";

const ref = "Archive message";
const toast = "Message archived";

const toastExperiment: Experiment = {
  id: "toast",
  name: "Toast",
  confirm: "Archives the message",
  controls: [
    {
      key: "persistent",
      label: "duration={Infinity}",
      description: "The toast stays until someone presses Undo or dismisses it.",
    },
    {
      key: "top",
      label: 'side="top"',
      description: "The toasts show at the top edge and stack downward.",
    },
    {
      key: "end",
      label: 'align="end"',
      description: "The toasts sit at the end edge instead of the centre.",
    },
    {
      key: "slow",
      label: "action",
      description: "Undo runs for 1.2 seconds before the toast closes.",
    },
  ],
  examples: [
    {
      label: "Archive it",
      description: "Presses Archive message: the status changes and a toast appears.",
      steps: [{ ref, action: "press" }],
    },
    {
      label: "Archive, then undo",
      description: "Archives the message, then presses Undo in the toast.",
      steps: [
        { ref, action: "press" },
        { ref: toast, action: "press", args: ["Undo"] },
        { ref: "Message status", action: "expect", args: ["In inbox"] },
      ],
    },
    {
      label: "Archive, pause, undo",
      description: "Pauses the toast's countdown, then presses Undo.",
      steps: [
        { ref, action: "press" },
        { ref: toast, action: "pause" },
        { ref: toast, action: "press", args: ["Undo"] },
      ],
    },
    {
      label: "Read the toast",
      description: "Finds the toast by its title.",
      query: { text: toast },
    },
  ],
  notes: [
    "The agent sees no toast until one shows. Then it is one `toast` with `pause` and `press`, named by its title, and it arrives in `appeared` of the step that caused it, with its `text` and its `buttons`. A region needs no mark: it is left out while it is empty.",
    '`press` takes the text of a button, like `Undo`. An unknown text fails and lists the buttons. The app sees `details.source === "agent"` on the action.',
    "A toast closes by itself after five seconds, and then the agent can't find it: `press` fails with `No component`. An agent that takes longer than that between two calls loses the action, so give an action that matters `duration: Infinity`.",
    "`pause` holds every countdown of the region and takes no meaningful argument: `pause(false)` pauses too. No action releases it, so a toast an agent paused stays until it is pressed or dismissed.",
    "While a slow action runs, `press` reports success and the button reads `Restoring…` in `buttons`: the message is restored only afterwards. Check the status with `expect` or a snapshot.",
    'When the app refuses the agent\'s change, the toast still closes and the status stays as it was: filter on `details.source === "agent"` in `onAction`.',
    "`data-agent-confirm` goes on `Archive message`, the control that changes the status. The toast's own `Undo` is not gated.",
  ],
  browserNotes: [
    'In Chrome, the front toast slides in from its edge over 300 ms with `ease-out`, as ui-sdk\'s own styling example does. With `side="top"` the stack grows downward (toasts at 16, 30 and 44 px from the top) and with `align="end"` the right edge sits 16 px from the window\'s. Centred, its edges sit 17 px from each side of a 390 px frame, and nothing scrolls sideways.',
    'The region is fixed to the window, like the Drawer\'s viewport: the lab confines it to the bench with its `--bench-*` edges, and its edges then sit 16 px inside the bench (centre 651, right 1061, top 72, bottom 412 in a 1438x749 window; left 241 in right to left with `align="end"`). That confinement is in the bench, not in the delivered `Toast`.',
    "With three toasts stacked, closing the front one, played at a tenth of the speed, slides it 30 px toward the edge while it fades (opacity 0.62 after the first 200 ms of that slow clip) and the next toast rises into its place. Under ui-sdk's own CSS the leaving toast stays put and fades while the next one rises onto it, so the two overlap. Its leaving transition is 150 ms. The reduced-motion branch (opacity only, no slide) was not checked in Chrome.",
    "F6 focuses the toast and shows its focus ring (a 3 px ring and an inner line at 50 %); Escape closes it and focus returns to `Archive message`. The ring needs `dark:focus-visible:ring-ring/50`, because `dark:ring-foreground/10` overrides the colour.",
    "A pointer over the toast holds its countdown: it was still there after 5.8 s, and closed 5.8 s after the pointer left. With `duration={Infinity}` it was still there after 6 s.",
    "With the slow action, Undo has `data-pending` and `aria-busy` and reads `Restoring…`, and the status still reads `Archived` while it runs; the toast is gone 1.6 s after the press.",
    "In right to left the button moves to the start side and the text aligns right; the full stop of the English description lands at the left end. Light and dark were checked.",
  ],
  code: toastCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/toast/toast.bench");
    return { default: bench.ToastBench };
  }),
};

export { toastExperiment };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { hoverCardCode } from "@/lab/experiments/hover-card/hover-card.code";

const ref = "@claude";
const open = { ref, action: "setOpen", args: [true] };
const follow = { ref: "Follow", action: "press" };
const reads = (name: string, value: string) => ({ ref: name, action: "expect", args: [value] });

const hoverCard: Experiment = {
  id: "hover-card",
  name: "Hover Card",
  confirm: "Opens the profile card",
  controls: [
    { key: "disabled", label: "disabled", description: "The card never opens. The link works." },
    {
      key: "keepMounted",
      label: "keepMounted",
      description: "The card stays in the page while closed.",
    },
  ],
  examples: [
    {
      label: "Follow the link",
      description: "Presses the link.",
      steps: [{ ref, action: "press" }, reads("Page", "Profile")],
    },
    {
      label: "Open and follow",
      description: "Opens the card, then presses its button.",
      steps: [open, follow, reads("Following", "Yes")],
    },
    {
      label: "Press while closed",
      description: "Presses the card's button without opening it.",
      steps: [follow],
    },
    {
      label: "Open and close",
      description: "Opens the card, then closes it.",
      steps: [open, { ref, action: "setOpen", args: [false] }],
    },
    {
      label: "Disabled card",
      description: "Asks to open a disabled card.",
      settings: { disabled: true },
      steps: [open],
    },
  ],
  notes: [
    "An agent sees a `hover-card` named by its trigger's text, with `open`, `setOpen` and `press`. `press` follows the link without opening the card. An `aria-label` on the content names nothing.",
    "Closed, nothing says what the card holds. Open, its `text` and `buttons` are listed, and its `Button`s can be pressed. A plain link in it is listed as text only: render it as a `Button` to let an agent follow it.",
    "A card an agent opens stays open until something closes it, as no pointer leaves it.",
    "Left alone, ui-sdk lets `setOpen(true)` open a `disabled` card (vercel-labs/ui#1656). This `HoverCard` cancels that, and the step fails.",
    "When the app cancels the opening with `details.cancel()`, the step fails.",
    "Under `data-agent-confirm` on the `HoverCardTrigger`, the bridge's `allow` receives `step.confirm` to open the card and to follow the link. On the content, opening asks nothing and each button inside does.",
  ],
  browserNotes: [
    "Resting the pointer on the link or reaching it with Tab opens the card, Tab moves into it, Escape closes it and Enter follows the link. A disabled card stays closed on hover.",
    "A card an agent opened stayed open when the pointer moved elsewhere, and closed on a press outside it.",
    "With `keepMounted`, a closed card is hidden and an agent can't press its button: the step finds no such component. jsdom lets it.",
    "The examples that were run matched the tests, with and without cancel. A focused link shows a 3 px ring and a 1 px inner line, which it lacked.",
    "Checked in dark, light, right to left and at 390 px, where the card stays inside the window. Not checked: touch, a screen reader, one card for many links, and the animation.",
  ],
  code: hoverCardCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/hover-card/hover-card.bench");
    return { default: bench.HoverCardBench };
  }),
};

export { hoverCard };

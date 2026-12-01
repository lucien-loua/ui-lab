import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { toolbarCode } from "@/lab/experiments/toolbar/toolbar.code";

const press = (ref: string) => ({ ref, action: "press" });
const last = (value: string) => ({ ref: "Last action", action: "expect", args: [value] });

const toolbar: Experiment = {
  id: "toolbar",
  name: "Toolbar",
  confirm: "Changes the document",
  controls: [
    { key: "vertical", label: 'orientation="vertical"', description: "The items stack." },
    { key: "disabled", label: "disabled", description: "No item can be used." },
    {
      key: "groupDisabled",
      label: "ToolbarGroup disabled",
      description: "Undo and Redo can't be used.",
    },
  ],
  examples: [
    {
      label: "Press a button",
      description: "Presses Undo by its name.",
      steps: [press("Undo"), last("Undo")],
    },
    {
      label: "Format",
      description: "Turns Bold on and aligns right.",
      steps: [
        { ref: "Bold", action: "setPressed", args: [true] },
        { ref: "Alignment", action: "setValue", args: [["right"]] },
        last("Align right"),
      ],
    },
    {
      label: "Find",
      description: "Writes in the toolbar's field.",
      steps: [{ ref: "Find", action: "setValue", args: ["title"] }, last("Find title")],
    },
    {
      label: "Follow the link",
      description: "Presses the Help link.",
      steps: [press("Help"), last("Help")],
    },
    {
      label: "Disabled group",
      description: "Presses Undo in a disabled group.",
      settings: { groupDisabled: true },
      steps: [press("Undo")],
    },
    {
      label: "Disabled toolbar",
      description: "Writes in a disabled toolbar.",
      settings: { disabled: true },
      steps: [{ ref: "Find", action: "setValue", args: ["title"] }],
    },
  ],
  notes: [
    "An agent sees a `toolbar` named by its `aria-label`, with `press` and its `buttons`. A button is pressed by its own name, or with `press` on the toolbar and the name as its argument.",
    "A `Toggle` inside is listed on its own with `setPressed`, and a toggle group with `setValue` and `toggle`.",
    "Left alone, ui-sdk lists neither a `ToolbarInput` (vercel-labs/ui#1655) nor a `ToolbarLink` (vercel-labs/ui#1467). This `ToolbarInput` is an `input` with `setValue` and `clear`, and this `ToolbarLink` a `button` with `press` that stays a link.",
    "In the field, a `setValue` past `maxLength`, a list, an object, `true` or `null` fails. A number is written as text.",
    "When the app cancels the agent's change with `details.cancel()` in the field's or a toggle's callback, the step fails. A press can't be canceled.",
    "A disabled toolbar or group offers no action on its items, links and fields included.",
    "Under `data-agent-confirm` on the `Toolbar`, the bridge's `allow` receives `step.confirm` for every item.",
  ],
  browserNotes: [
    "The toolbar is one Tab stop: the arrows move between its items, the field keeps them while they move its caret, and Tab leaves. Enter follows the focused link, which shows a 3 px ring and a 1 px inner line, which it lacked.",
    "Every item is 32 px high, the height of a `Toggle`, and buttons and links are in the text colour, so they no longer look disabled beside the toggles.",
    "Vertical, the items stack across one width, groups included, and the up and down arrows move between them.",
    "The examples that were run matched the tests.",
    "Checked in dark, light, right to left and at 390 px, where the bar wraps onto two lines and nothing scrolls sideways. Not checked: touch, a screen reader, a menu or select inside the bar.",
  ],
  code: toolbarCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/toolbar/toolbar.bench");
    return { default: bench.ToolbarBench };
  }),
};

export { toolbar };

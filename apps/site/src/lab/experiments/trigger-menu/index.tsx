import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { triggerMenuCode } from "@/lab/experiments/trigger-menu/trigger-menu.code";

const ref = "Message";
const open = { ref, action: "open" };
const write = (text: string) => ({ ref, action: "setValue", args: [text] });
const insert = (text: string) => ({ ref, action: "insert", args: [text] });

const triggerMenu: Experiment = {
  id: "trigger-menu",
  name: "Trigger Menu",
  confirm: "Writes in your message",
  controls: [
    { key: "disabled", label: "disabled", description: "It takes no change." },
    { key: "readOnly", label: "readOnly", description: "It can be read, not written." },
    { key: "required", label: "required", description: "The form needs a message." },
  ],
  examples: [
    {
      label: "Write and mention",
      description: "Writes, opens the menu, and inserts a mention.",
      steps: [write("Ask "), open, insert("@codex ")],
    },
    {
      label: "Insert while closed",
      description: "Inserts without opening the menu first.",
      steps: [insert("@codex ")],
    },
    {
      label: "Pick a suggestion",
      description: "Opens the menu and presses a suggestion.",
      steps: [open, { ref, action: "press", args: ["Codex"] }],
    },
    {
      label: "Write a command",
      description: "Writes a command as text.",
      steps: [write("/summarize ")],
    },
    {
      label: "Read-only field",
      description: "Opens the menu on a field that can't be written.",
      settings: { readOnly: true },
      steps: [open],
    },
  ],
  notes: [
    "An agent sees two components named by the label: a `textarea` with `setValue` and `clear`, and a `trigger-menu` with `open`, `setOpen`, `insert` and `press`. `setValue` and `insert` find the right one by name. `expect` and `press` need a `ref`.",
    "Rendered as a plain `textarea`, a `TriggerMenuInput` gives an agent no way to write (vercel-labs/ui#1655). This one renders a `Textarea` unless `render` says otherwise.",
    "`open` types the first trigger at the caret and reads ok with `pending`, whatever its argument, so it can't open the `/` commands. Right after a word it types it and fails. `setOpen(true)` doesn't open it.",
    "`insert` replaces the trigger and what follows with the text given. While the menu is closed it reads ok and writes nothing.",
    "An agent can't choose a suggestion: `press` finds no button, and `insert` and `setValue` never call `onSelect`. A command written as text doesn't run.",
    "`query` within the `trigger-menu` lists the suggestions of an open menu.",
    "Left alone, ui-sdk lets `open` and `insert` write into a read-only field (vercel-labs/ui#1658). This `TriggerMenuInput` cancels it: `open` fails and nothing changes. An element passed to `render` has to cancel it too.",
    "While `disabled`, neither offers an action. A `setValue` past `maxLength` fails.",
    "To refuse what an agent writes, cancel in the `onValueChange` of the `TriggerMenuInput`: it stops `setValue`, `open` and `insert`.",
    "Under `data-agent-confirm` on the `TriggerMenuInput`, the bridge's `allow` receives `step.confirm`.",
  ],
  browserNotes: [
    "Typing `@` or `/` opens the list at the caret, typing narrows it, Enter inserts the highlighted item and calls `onSelect`. A disabled command is dimmed.",
    "Typing in a read-only field changes nothing and opens no list.",
    "Checked in dark, light, right to left and at 390 px, where the list and the field stay inside the window. The examples gave the same results as the tests, with and without cancel.",
    "Not checked: touch, a screen reader, a loader, arguments, and a list near the edge of the window.",
  ],
  code: triggerMenuCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/trigger-menu/trigger-menu.bench");
    return { default: bench.TriggerMenuBench };
  }),
};

export { triggerMenu };

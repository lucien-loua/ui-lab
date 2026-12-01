import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { popoverCode } from "@/lab/experiments/popover/popover.code";

const working = { disabled: false, locked: false };
const ref = "Reminder";
const setOpen = (open: boolean) => ({ ref, action: "setOpen", args: [open] });
const note = { ref: "Note", action: "setValue", args: ["Water the plants"] };

const popover: Experiment = {
  id: "popover",
  name: "Popover",
  confirm: "Changes the reminder",
  controls: [
    { key: "disabled", label: "disabled trigger", description: "Nobody can open it." },
    {
      key: "locked",
      label: "dismissible={false}",
      description: "Escape and outside presses don't close it.",
    },
  ],
  examples: [
    {
      label: "Open it",
      description: "Opens the popover.",
      settings: working,
      steps: [setOpen(true)],
    },
    {
      label: "Write and save",
      description: "Opens it, writes a note, presses Save, then checks what was saved.",
      settings: working,
      steps: [
        setOpen(true),
        note,
        { ref, action: "press", args: ["Save"] },
        { ref: "Last saved", action: "expect", args: ["Water the plants"] },
      ],
    },
    {
      label: "Write while closed",
      description: "The field isn't on the page yet.",
      settings: working,
      steps: [note],
    },
    {
      label: "Open a disabled one",
      description: "The trigger is disabled: the component refuses this.",
      settings: { ...working, disabled: true },
      steps: [setOpen(true)],
    },
    {
      label: "Read the popover",
      description: "Finds it by its name.",
      query: { text: "Reminder" },
    },
  ],
  notes: [
    "Closed, an agent sees one `popover` with `setOpen` and `press`, named by its trigger. The title repeats that text, so the agent keeps one name once it's open.",
    "The fields inside are listed only while it's open. `press` with a button's text opens a closed popover first, then presses the button.",
    "Save submits a form, as the ui-sdk docs show, so an empty required note stays open. The saved note is a read-only Input, which `expect` can check.",
    "`setOpen` takes only `true` or `false`. An app that cancels the change in `onOpenChange` fails the step.",
    "Left alone, ui-sdk's `setOpen` opens a popover whose trigger is disabled (vercel-labs/ui#1656), and the agent then fills and presses what's inside. This `Popover` cancels that while every `PopoverTrigger` inside it is disabled. A trigger outside it, connected by a controller, isn't checked.",
    "`setOpen(false)` closes it even with `dismissible={false}`.",
    "`data-agent-confirm` goes on the trigger and around the buttons.",
  ],
  browserNotes: [
    "It opens with focus in the field, and Escape returns focus to the trigger. Enter saves, and an empty note stays open with its error.",
    "The panel is 288 px wide and fades and scales in and out. In right to left it lines up with the trigger's other edge by itself.",
    "On a small touch screen it's a full-width bottom sheet that dims the page and closes on a swipe down, checked with touch emulation at 390 px. The bench raises the sheet over the lab panels, which an app has no need to do.",
    "A popover has no `persistentElements`, unlike a Dialog, so the lab leaves `modal` out: the console would be unusable behind it.",
  ],
  code: popoverCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/popover/popover.bench");
    return { default: bench.PopoverBench };
  }),
};

export { popover };

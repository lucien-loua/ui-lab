import type { Experiment } from "@/lab/types";
import { DialogBench } from "@/lab/experiments/dialog/dialog.bench";
import { dialogCode } from "@/lab/experiments/dialog/dialog.code";

const dialogRef = "Edit profile";
const setOpen = (open: boolean) => ({ ref: dialogRef, action: "setOpen", args: [open] });
const rename = { ref: "Display name", action: "setValue", args: ["Grace Hopper"] };

const dialog: Experiment = {
  id: "dialog",
  name: "Dialog",
  confirm: "Opens or closes the dialog",
  controls: [
    {
      key: "trapFocus",
      label: 'modal="trap-focus"',
      description: "Keeps Tab inside and leaves the page usable.",
    },
    {
      key: "nonModal",
      label: "modal={false}",
      description: "Sits beside the page. Wins over trap-focus.",
    },
    {
      key: "locked",
      label: "dismissible={false}",
      description: "Escape and outside presses don't close it.",
    },
  ],
  examples: [
    { label: "Open it", description: "Opens the dialog.", steps: [setOpen(true)] },
    {
      label: "Rename and save",
      description: "Opens it, changes the name, presses Save, then checks the saved name.",
      steps: [
        setOpen(true),
        rename,
        { ref: dialogRef, action: "press", args: ["Save"] },
        { ref: "Current name", action: "expect", args: ["Grace Hopper"] },
      ],
    },
    {
      label: "Press Save while closed",
      description: "One step, with the dialog closed.",
      steps: [{ ref: dialogRef, action: "press", args: ["Save"] }],
    },
    {
      label: "Edit behind it",
      description: "Opens it, then changes the field under it.",
      steps: [setOpen(true), { ref: "Team", action: "setValue", args: ["Difference Engine"] }],
    },
    { label: "Close it", description: "Closes the dialog.", steps: [setOpen(false)] },
    {
      label: "Read the dialog",
      description: "Finds it by its name.",
      query: { text: "Edit profile" },
    },
  ],
  notes: [
    'The saved name is a read-only Input named Current name, so the agent can check it with `expect`. A paragraph, `role="status"` or `<output>` shows no entry in the snapshot, and `query` text doesn\'t search values: text the agent has to verify belongs in a field.',
    "Closed, an agent sees one component with `setOpen` and `press`, named by its trigger. It opens by that name or by `dialog`.",
    "The title repeats the trigger's text, so the agent keeps one name before and after the dialog opens. Open, it lists its text (title, description and field labels), its buttons and the fields inside it. With a title that differs from the trigger, a later step that still uses the trigger's name fails.",
    "`press` with a button's text opens a closed dialog first, presses the button, and says both in the step's result.",
    'A Close part\'s `value` reaches `onOpenChange` as `details.returnValue`, with `details.source === "agent"`, so the app tells Save from Cancel.',
    "`setOpen(false)` closes it even with `dismissible={false}`: an agent can close a form with unsaved changes without being asked.",
    "When the app cancels the change with `details.cancel()`, the dialog stays as it was and the step fails.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm` for each step, and a refusal leaves the dialog closed.",
    "Left alone, ui-sdk's `setOpen` opens a dialog whose trigger is disabled. This `Dialog` cancels that while every `DialogTrigger` inside it is disabled. A trigger outside it, connected by a controller, isn't checked.",
  ],
  browserNotes: [
    "The `Dialog` presents as `auto`: centred on a desktop, a full-width bottom sheet on a small touch screen. The bench raises the sheet viewport over the lab panels, which an app has no need to do. Checked with touch emulation at 390 px.",
    "Modal, the default: the page behind is inert. The snapshot lists the field behind as `disabled` with no actions, and a later call on it fails with `Team (c16) is behind Edit profile (c18), which is open. Finish that or close it first.` jsdom has no `inert`, so the tests can't see this.",
    "`act` resolves once the dialog is open, before the page behind it is inert. A step in that gap, in the same call or the next one, changes Team behind the modal. It shows when the open takes a moment, like the first open on this heavy page. Fixed upstream but not released yet, so still true on 0.1.0-beta.19 (vercel-labs/ui#1527).",
    'With `modal="trap-focus"` or `modal={false}`, the agent can change the field behind the open dialog.',
    "With `dismissible={false}`, Escape from a person leaves it open, and the agent's `setOpen(false)` closes it.",
    "`persistentElements` keeps parts of the page usable under the modal, and presses on them don't close it. The lab passes its own panels, so a person can answer the agent while the dialog is open.",
  ],
  code: dialogCode,
  Bench: DialogBench,
};

export { dialog };

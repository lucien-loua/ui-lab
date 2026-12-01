import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { alertDialogCode } from "@/lab/experiments/alert-dialog/alert-dialog.code";

const ref = "Delete project";
const status = { ref: "Project status", action: "expect", args: ["Deleted"] };

const alertDialog: Experiment = {
  id: "alert-dialog",
  name: "Alert Dialog",
  confirm: "Deletes the project",
  controls: [
    {
      key: "locked",
      label: "dismissible={false}",
      description: "Escape doesn't close it. An outside press never does.",
    },
    {
      key: "slow",
      label: "action",
      description: "Delete forever runs for 1.2 seconds before it closes the dialog.",
    },
    { key: "disabled", label: "disabled trigger", description: "Nobody can open it." },
  ],
  examples: [
    {
      label: "Open it",
      description: "Opens the dialog.",
      steps: [{ ref, action: "setOpen", args: [true] }],
    },
    {
      label: "Cancel",
      description: "Opens it, then answers Cancel.",
      steps: [
        { ref, action: "setOpen", args: [true] },
        { ref, action: "press", args: ["Cancel"] },
        { ref: "Project status", action: "expect", args: ["Active"] },
      ],
    },
    {
      label: "Delete, then check",
      description: "Presses Delete forever while closed, then checks the project's status.",
      steps: [{ ref, action: "press", args: ["Delete forever"] }, status],
    },
    {
      label: "Close it",
      description: "Opens the dialog, then closes it without an answer.",
      steps: [
        { ref, action: "setOpen", args: [true] },
        { ref, action: "setOpen", args: [false] },
      ],
    },
    {
      label: "Read the dialog",
      description: "Finds it by its name.",
      query: { text: "Delete project" },
    },
  ],
  notes: [
    "The agent sees one `alert-dialog` with `setOpen` and `press`, named by its trigger. A trigger written with `render={<Button />}` shows up twice, as a button and as the dialog, under the same label: use `AlertDialogTrigger` itself.",
    "Open, it lists its text (title, description) and its buttons, `Cancel` and `Delete forever`. A name that isn't one fails and lists them.",
    '`press` with the confirming button\'s text opens a closed dialog first. The app sees `imperative`, then `close-press` with `details.returnValue === "confirm"`, both with `details.source === "agent"`.',
    'The result of the answer is a read-only Input named Project status, so the agent can check it with `expect`: a paragraph or `role="status"` shows no entry in the snapshot.',
    "`setOpen(false)` closes it even with `dismissible={false}`: an agent can dismiss the question without answering it.",
    "When the app cancels a change, the step fails and the dialog stays as it was. A disabled trigger can't be opened by `setOpen`: `AlertDialog` cancels it, as `Dialog` does (vercel-labs/ui#1656).",
    "`data-agent-confirm` goes on the confirming `AlertDialogClose`, not on the trigger or the content: opening the dialog and pressing Cancel ask nobody, and pressing `Delete forever` waits for a person. When it is refused with the dialog closed, the dialog the step opened closes again; with the dialog already open, it stays open.",
    "With an `action` that returns a Promise, a press on the confirming button reports success while the action is still running: the dialog is open, its buttons are disabled and the status unchanged. Check the status afterwards with `expect` or a snapshot.",
  ],
  browserNotes: [
    "In Chrome, the same steps give the same answers as the tests: the press while closed deletes, a disabled trigger refuses `setOpen`, and `dismissible={false}` keeps Escape from a person from closing it.",
    "Opening focuses Cancel, Tab cycles between Cancel and the confirming button, and Escape returns focus to the trigger. Enter on the confirming button deletes and focus lands on the trigger.",
    "While the action runs, the confirming button has `data-pending`, `aria-busy` and `aria-disabled` and reads `Deleting…`, and Cancel has `aria-disabled`.",
    "In right to left the two buttons swap sides and nothing scrolls sideways. Light and dark were checked.",
  ],
  code: alertDialogCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/alert-dialog/alert-dialog.bench");
    return { default: bench.AlertDialogBench };
  }),
};

export { alertDialog };

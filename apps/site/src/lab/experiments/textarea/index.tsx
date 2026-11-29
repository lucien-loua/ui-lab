import type { Experiment } from "@/lab/types";
import { TextareaBench } from "@/lab/experiments/textarea/textarea.bench";
import { textareaCode } from "@/lab/experiments/textarea/textarea.code";

const working = { disabled: false, readOnly: false };
const set = (value: unknown) => ({ ref: "Feedback", action: "setValue", args: [value] });
const send = { ref: "Send", action: "press" };

const textarea: Experiment = {
  id: "textarea",
  name: "Textarea",
  confirm: "Changes the feedback",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused, edited or sent." },
    { key: "readOnly", label: "readOnly", description: "Can be focused and copied, not edited." },
  ],
  examples: [
    {
      label: "Write and send",
      description: "Fills the field, presses Send, then checks what was sent.",
      settings: working,
      steps: [set("Great lab"), send, { ref: "Last sent", action: "expect", args: ["Great lab"] }],
    },
    {
      label: "Two lines",
      description: "Line breaks are kept in the field.",
      settings: working,
      steps: [set("First line\nSecond line")],
    },
    {
      label: "Too long",
      description: "Past maxLength: the component refuses it.",
      settings: working,
      steps: [set("x".repeat(161))],
    },
    {
      label: "Send nothing",
      description: "The form refuses an empty message.",
      settings: working,
      steps: [{ ref: "Feedback", action: "clear" }, send],
    },
    { label: "Read the field", description: "Finds it by its label.", query: { text: "Feedback" } },
  ],
  notes: [
    "The agent sees a `textarea` with `setValue` and `clear`, named by the Field's label. The snapshot says it is `required` but gives no `maxLength`: the description shows the limit to people.",
    "A press on the form's Send button submits it, and the sent text can be checked with `expect` in the same call. The read-only Input that shows it is one line, so the app turns line breaks into spaces: left as they are, an input drops them and joins the words.",
    "There is no action for the submit shortcut: press Send.",
    "A press on Send that the form refuses still succeeds. The result's `appeared` holds the field with its error.",
    "Left alone, ui-sdk's Textarea and Input hand `onValueChange` null, objects, lists and booleans, and text past `maxLength`, while the step succeeds (vercel-labs/ui#1546). These components cancel them, so the text stays. The step fails, except for an object, which it reports as done: check with `expect`. A number is stored as text.",
    "A disabled or read-only field takes no action.",
  ],
  browserNotes: [
    "The field grows from 64 px with its text, stops at 192 px and scrolls, then shrinks back once sent.",
    "Command+Enter sends and Enter adds a line, in light and dark.",
    "At 390 px nothing scrolls sideways, in right to left too.",
  ],
  code: textareaCode,
  Bench: TextareaBench,
};

export { textarea };

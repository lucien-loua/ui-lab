import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { fieldCode } from "@/lab/experiments/field/field.code";

const field: Experiment = {
  id: "field",
  name: "Field",
  confirm: "Changes the email",
  controls: [
    { key: "required", label: "required", description: "The form needs a value." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    {
      key: "native",
      label: "empty FieldError",
      description: "The browser's message, in the browser's language.",
    },
    { key: "invalid", label: "invalid", description: "An error from your code, shown at once." },
  ],
  examples: [
    {
      label: "Fill a valid email",
      description: "Sets the input by the field's label.",
      steps: [{ ref: "Email", action: "setValue", args: ["ada@example.com"] }],
    },
    {
      label: "Fill an invalid email",
      description: "Sets text that isn't an email address.",
      steps: [{ ref: "Email", action: "setValue", args: ["ada"] }],
    },
    {
      label: "Clear it",
      description: "Empties the input.",
      steps: [{ ref: "Email", action: "clear" }],
    },
    {
      label: "Submit",
      description: "Presses the form's button.",
      steps: [{ ref: "Subscribe", action: "press" }],
    },
    {
      label: "Fill, then submit",
      description: "Sets a valid email, sends the form, then checks what was subscribed.",
      steps: [
        { ref: "Email", action: "setValue", args: ["ada@example.com"] },
        { ref: "Subscribe", action: "press" },
        { ref: "Subscribed", action: "expect", args: ["ada@example.com"] },
      ],
    },
    { label: "Read the field", description: "Finds it by its label.", query: { text: "Email" } },
  ],
  notes: [
    "An agent fills the Input by the field's label. The field itself shows in the snapshot only while it has errors.",
    "After a valid submit the app shows what it subscribed in a read-only Input named Subscribed, so the agent can check it with `expect` in the same call. The same text in a paragraph would be invisible to it.",
    "The errors are written in the site's language, with `match` on each one. An empty `FieldError` shows the browser's own message, in the browser's language, so the page and the agent read a different language from the rest of the interface.",
    "Before a submit, an invalid value is taken without an error: the step succeeds and nothing shows.",
    "A press on a submit button that the form refuses still succeeds. The result's `appeared` holds the field, with its error in `text`, next to the description.",
    "Once errors show, a new value updates them without a change in the step's result: read the field again with `query` or `snapshot`.",
    "The field's `errors` holds the messages it shows.",
  ],
  code: fieldCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/field/field.bench");
    return { default: bench.FieldBench };
  }),
};

export { field };

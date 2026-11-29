import type { Experiment } from "@/lab/types";
import { InputBench } from "@/lab/experiments/input/input.bench";
import { inputCode } from "@/lab/experiments/input/input.code";

const input: Experiment = {
  id: "input",
  name: "Input",
  confirm: "Changes the website",
  controls: [
    { key: "readOnly", label: "readOnly", description: "Can be focused and copied, not edited." },
    { key: "disabled", label: "disabled", description: "Can't be focused, edited or submitted." },
    { key: "invalid", label: "invalid", description: "An error from your code, shown at once." },
  ],
  examples: [
    {
      label: "Set the website",
      description: "Replaces the text by the field's label.",
      steps: [{ ref: "Website", action: "setValue", args: ["ada.dev"] }],
    },
    {
      label: "Clear it",
      description: "Empties the input the way the Clear button does.",
      steps: [{ ref: "Website", action: "clear" }],
    },
    {
      label: "Set, then check",
      description: "Sets a value and reads it back with expect.",
      steps: [
        { ref: "Website", action: "setValue", args: ["ada.dev"] },
        { ref: "Website", action: "expect", args: ["ada.dev"] },
      ],
    },
    { label: "Read the field", description: "Finds it by its label.", query: { text: "Website" } },
  ],
  notes: [
    "The agent sees one component, the Input, named by the Field's label, with `setValue` and `clear`. The group, its text and the Clear button are not components of their own, so the agent can't press it: it empties the input with `clear`, and a `press` fails with `has nothing to press now`.",
    '`setValue` and `clear` reach `onValueChange` with `source: "agent"`, and the app can cancel them: the text stays as it was and the step fails. A `disabled` or `readOnly` input takes no action.',
    "`expect` reads the text back in the same call, and a wrong value fails the step with what the input holds.",
    "The Clear button appears once the input goes from empty to filled, and empties it, returns focus and hides again. On an input that starts filled it appears a moment after the first render, not with it, so a test has to wait for it on 0.1.0-beta.19. Fixed upstream, not released yet (vercel-labs/ui#1535).",
  ],
  browserNotes: [
    "The prefix, the text and the Clear button sit in one field, 288 x 32 px like the other fields, in light and dark. The group draws the focus ring and the invalid edge.",
    "Escape in a filled input empties it and keeps focus there. Tab then reaches Clear, which shows its own focus ring.",
    "`disabled` and `readOnly` hide Clear. `invalid` marks the input and shows the app's error under the description.",
    'In right to left, a URL\'s `https://` reads backwards, so the group is `dir="ltr"` and only the label and description follow the page. At 390 px nothing scrolls sideways.',
  ],
  code: inputCode,
  Bench: InputBench,
};

export { input };

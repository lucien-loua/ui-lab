import type { Experiment } from "@/lab/types";
import { TokenInputBench } from "@/lab/experiments/token-input/token-input.bench";
import { tokenInputCode } from "@/lab/experiments/token-input/token-input.code";

const ref = "Message";
const codex = { type: "mention", value: "codex", label: "Codex" };
const sends = (value: string) => ({ ref: "Sends", action: "expect", args: [value] });

const tokenInput: Experiment = {
  id: "token-input",
  name: "Token Input",
  confirm: "Edits your message",
  controls: [
    { key: "disabled", label: "disabled", description: "It takes no change." },
    { key: "readOnly", label: "readOnly", description: "It can be read, not edited." },
    { key: "required", label: "required", description: "The form needs a message." },
  ],
  examples: [
    {
      label: "Write a message",
      description: "Replaces the draft with plain text.",
      steps: [{ ref, action: "setValue", args: ["Ship it Friday."] }, sends("Ship it Friday.")],
    },
    {
      label: "Mention an agent",
      description: "Inserts a mention at the end.",
      steps: [{ ref, action: "insert", args: [codex] }],
    },
    {
      label: "Remove a mention",
      description: "Removes the token by its id.",
      steps: [
        { ref, action: "removeToken", args: ["draft-claude"] },
        sends("Ask  about the launch."),
      ],
    },
    {
      label: "Remove by name",
      description: "Passes the token's value instead of its id.",
      steps: [{ ref, action: "removeToken", args: ["claude"] }],
    },
    {
      label: "Mention with no label",
      description: "Inserts a token that lacks its label.",
      steps: [{ ref, action: "insert", args: [{ type: "mention", value: "codex" }] }],
    },
    {
      label: "Clear",
      description: "Empties the field.",
      steps: [{ ref, action: "clear" }, sends("")],
    },
  ],
  notes: [
    'An agent sees a `token-input` named by its label, with its `value`: a list of text and of tokens `{ type, value, label, id }`, and `setValue`, `insert`, `removeToken` and `clear`. `setValue` takes text, which stays text (`"@codex"` makes no token), or a list.',
    "`removeToken` takes the token's `id`, not its `value`. Give a token your own `id`: without one ui-sdk generates it. `expect` compares the whole value, ids included.",
    "The `TriggerMenu` of agents is not listed while it is closed, so an agent doesn't learn from the field which agents can be mentioned. It can also insert a value your app never offered: check tokens before sending them.",
    'Left alone, ui-sdk takes a part with no `label`, or a number in the list, and rendering it crashes the field. `insert` with a number, or with nothing, does too. This `TokenInput` throws for an agent\'s change, and the step fails with "A part must be text, or a token with a type, a value and a label."',
    "While `disabled` or `readOnly`, it offers no action.",
    "When the app cancels the agent's change with `details.cancel()`, `insert`, `clear` and `removeToken` fail. `setValue` reads ok while the value holds a token, with `result: false` in the step, and nothing changes: check the value after it.",
    "Under `data-agent-secret` the value reads `[redacted]`, and so does the reason a step failed. A `removeToken` that removes nothing reads ok, with `result: false` in the step.",
    "Under `data-agent-confirm` on the `TokenInputEditor`, the bridge's `allow` receives `step.confirm`. On the `TokenInput` it is ignored.",
  ],
  browserNotes: [
    "Typing `@` opens the menu at the caret. Typing narrows it, Enter inserts the highlighted agent and a space, and Escape closes it.",
    "Backspace after a token removes it in one press. Tab leaves the field: the remove buttons are not in the tab order.",
    "A token is a 24 px chip, like a `Combobox` chip, with a 24 px remove button, which ui-sdk's `readOnly` leaves on screen and this `TokenInputTokenRemove` hides. Disabled, it dims with the field.",
    "Checked in dark, light, right to left and at 390 px, where the menu and the field stay inside the window. The examples gave the same results as the tests, with and without cancel and secret.",
    "Not checked: touch, a screen reader, undo of a removed token, and a long list of tokens.",
  ],
  code: tokenInputCode,
  Bench: TokenInputBench,
};

export { tokenInput };

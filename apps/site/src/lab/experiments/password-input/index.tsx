import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { passwordInputCode } from "@/lab/experiments/password-input/password-input.code";

const ref = "Password";
const setPassword = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const passwordInput: Experiment = {
  id: "password-input",
  name: "Password Input",
  confirm: "Changes the password",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused, changed or shown." },
    {
      key: "readOnly",
      label: "readOnly",
      description: "Keeps its text and refuses changes. A person can still show it.",
    },
    { key: "required", label: "required", description: "The form needs a password." },
    { key: "shown", label: "defaultVisible", description: "The password is shown at first." },
  ],
  examples: [
    {
      label: "Set a password",
      description: "Fills the field. The agent reads it back redacted.",
      steps: [setPassword("hunter2")],
    },
    {
      label: "Check it (refused)",
      description:
        "Fills the field, then asks to check it. A password refuses, so the run ends failed.",
      steps: [setPassword("hunter2"), { ref, action: "expect", args: ["hunter2"] }],
    },
    {
      label: "Show it",
      description: "Fills the field, then shows it. The agent still reads it redacted.",
      steps: [setPassword("hunter2"), { ref, action: "setVisible", args: [true] }],
    },
    {
      label: "Toggle it",
      description: "Shows the password, then hides it again.",
      steps: [
        { ref, action: "toggleVisible" },
        { ref, action: "toggleVisible" },
      ],
    },
    {
      label: "Press the toggle",
      description: "Presses the show button, which an agent can't.",
      steps: [{ ref, action: "press", args: ["Show password"] }],
    },
    {
      label: "Clear it",
      description: "Fills the field, then empties it.",
      steps: [setPassword("hunter2"), { ref, action: "clear" }],
    },
    {
      label: "Read the field",
      description: "Finds it by its label.",
      query: { text: ref },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label, with `setValue`, `clear`, `setVisible` and `toggleVisible`.",
    "An agent's `setValue` fills the field, and `onValueChange` then receives `details.source === \"agent\"`. The agent reads the password back as `[redacted]`, with no `data-agent-secret` needed, and that holds while the password is shown. `expect` on it fails with `is private, so expect can't check it`.",
    "The show button isn't something to `press`: it finds nothing. `setVisible` takes `true` or `false` and refuses anything else, `toggleVisible` flips it, and the snapshot's `visible` follows.",
    "A number becomes text: `3` gives `3`. A list fails, and the password stays.",
    "While it is `disabled` or `readOnly`, it offers no action, not even `setVisible`, and `setValue` fails with `takes no setValue now`. ui-sdk's docs say a read-only field can still be shown, and a person can: the agent can't.",
    "A change the app cancels leaves the password as it was, yet the step reads `ok: true` with `result: false` in the step. A canceled `setVisible` or `toggleVisible` reads the same. Don't rely on `ok` alone: read `visible` from the snapshot.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the lab's `Set a password` example fills the field and the result reads `[redacted]`. Showing it with the toggle turns the field to text and keeps focus in the input; the toggle has `aria-pressed` and keeps its name `Show password`.",
    "The toggle is a 24 px ghost button, 4 px from the top, the bottom and the end of the 32 px field. In right to left it moves to the start side, 4 px from the edge. At 390 px nothing scrolls sideways.",
    "With the keyboard, Tab from the field reaches the toggle with a 3 px focus ring, and Space shows the password and keeps focus on the toggle.",
    "Not checked: the light theme, and a password manager's fill.",
  ],
  code: passwordInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/password-input/password-input.bench");
    return { default: bench.PasswordInputBench };
  }),
};

export { passwordInput };

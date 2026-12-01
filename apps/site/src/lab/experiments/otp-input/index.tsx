import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { otpInputCode } from "@/lab/experiments/otp-input/otp-input.code";

const set = (value: string) => [{ ref: "Verification code", action: "setValue", args: [value] }];

const otpInput: Experiment = {
  id: "otp-input",
  name: "OTP Input",
  confirm: "Changes the code",
  controls: [
    { key: "letters", label: "pattern", description: "Accepts letters as well as digits." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its code and refuses changes." },
    { key: "invalid", label: "invalid", description: "An error from your code, shown at once." },
  ],
  examples: [
    { label: "Enter 123456", description: "Fills every slot.", steps: set("123456") },
    { label: "Enter 12345", description: "Fills five of six slots.", steps: set("12345") },
    { label: "Enter abc123", description: "Letters in a digits code.", steps: set("abc123") },
    { label: "Enter 1234567", description: "One character too many.", steps: set("1234567") },
    {
      label: "Fill, then clear",
      description: "Fills the code, then empties it.",
      steps: [...set("123456"), { ref: "Verification code", action: "clear" }],
    },
    {
      label: "Read the code",
      description: "Finds it by its label.",
      query: { text: "Verification code" },
    },
  ],
  notes: [
    "An agent sees one component with `setValue` and `clear`, found by the field's label. With no mark on it, a filled code reads `\"[redacted]\"` in the snapshot, in a step's `values` and `changes`, and in `subscribe`, where `previous` is redacted too.",
    'The component is `dir="ltr"` even in a right-to-left page: a code is typed and read left to right, and slots that filled from the right would show "1234" as "4321". The label and the description keep the page\'s direction.',
    "An empty code isn't redacted: the agent can tell empty from filled.",
    'The pattern and `maxLength` are applied silently. "abc123" in a digits code becomes "123", and "1234567" becomes "123456", both with `ok: true`: the agent can\'t read the code back to check.',
    "A change the app cancels leaves the code as it was, yet the step reads `ok: true`, with `result: false` in the step. Don't rely on `ok` alone for a secret field.",
    "The field's error text is redacted for the agent, so it can't read why a code was refused.",
    "Disabled or read-only, it takes no action.",
  ],
  code: otpInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/otp-input/otp-input.bench");
    return { default: bench.OtpInputBench };
  }),
};

export { otpInput };

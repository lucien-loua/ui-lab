import type { Control } from "@/lab/types";

// The agent switches every experiment has, beside its own controls.
const guards: Control[] = [
  {
    key: "confirm",
    label: "data-agent-confirm",
    description: "A person has to approve each agent step.",
  },
  {
    key: "secret",
    label: "data-agent-secret",
    description: "The agent reads the value as redacted.",
  },
  {
    key: "cancel",
    label: "app cancels changes",
    description: "onValueChange refuses what the agent sets.",
  },
];

export { guards };

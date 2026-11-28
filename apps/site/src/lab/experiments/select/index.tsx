import type { Experiment } from "@/lab/types";
import { SelectBench } from "@/lab/experiments/select/select.bench";
import { selectCode } from "@/lab/experiments/select/select.code";

const select: Experiment = {
  id: "select",
  name: "Select",
  confirm: "Changes the role",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its value and refuses changes." },
    { key: "required", label: "required", description: "The form needs a value." },
    { key: "multiple", label: "multiple", description: "The value becomes a list." },
    {
      key: "items",
      label: "items as data",
      description: "The root knows the options while closed.",
    },
    {
      key: "align",
      label: "alignItemWithTrigger",
      description: "Opens with the selected item on the trigger.",
    },
  ],
  examples: [
    {
      label: "Choose Admin",
      description: "Sets the value by the option's label.",
      steps: [{ ref: "Role", action: "setValue", args: ["Admin"] }],
    },
    {
      label: "Unknown option",
      description: "Asks for a value that doesn't exist.",
      steps: [{ ref: "Role", action: "setValue", args: ["Guest"] }],
    },
    {
      label: "Disabled option",
      description: "Asks for an option that is disabled.",
      steps: [{ ref: "Role", action: "setValue", args: ["Owner"] }],
    },
    {
      label: "Open the list",
      description: "Opens the popup without choosing.",
      steps: [{ ref: "Role", action: "open" }],
    },
    {
      label: "Set, then check",
      description: "Chooses Editor, then expects it.",
      steps: [
        { ref: "Role", action: "setValue", args: ["Editor"] },
        { ref: "Role", action: "expect", args: ["Editor"] },
      ],
    },
    { label: "Read the select", description: "Finds it by its label.", query: { text: "Role" } },
    {
      label: "List its options",
      description: "Returns every choice it has.",
      query: { within: "Role" },
    },
    {
      label: "Search an option",
      description: "Keeps the choices matching text.",
      query: { within: "Role", text: "ed" },
    },
    { label: "By kind", description: "Finds every select on the page.", query: { kind: "select" } },
    {
      label: "Unknown name",
      description: "Names a component that isn't there.",
      query: { within: "Team" },
    },
  ],
  code: selectCode,
  Bench: SelectBench,
};

export { select };

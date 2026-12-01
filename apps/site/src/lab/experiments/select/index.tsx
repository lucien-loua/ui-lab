import { lazy } from "react";
import type { Experiment } from "@/lab/types";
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
      label: "Ask for an unknown option",
      description: "Asks for a value that doesn't exist.",
      steps: [{ ref: "Role", action: "setValue", args: ["Guest"] }],
    },
    {
      label: "Ask for a disabled option",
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
    {
      label: "Choose two",
      description: "Sets a list of labels.",
      settings: { multiple: true },
      steps: [{ ref: "Role", action: "setValue", args: [["Viewer", "Editor"]] }],
    },
    {
      label: "Replace with one",
      description: "One label replaces the choices instead of joining them.",
      settings: { multiple: true },
      steps: [
        { ref: "Role", action: "setValue", args: [["Viewer", "Editor"]] },
        { ref: "Role", action: "setValue", args: ["Admin"] },
      ],
    },
    {
      label: "Disabled in the list",
      description: "A list with a disabled option changes nothing.",
      settings: { multiple: true },
      steps: [{ ref: "Role", action: "setValue", args: [["Viewer", "Owner"]] }],
    },
    {
      label: "Clear the choices",
      description: "Empties a multiple select.",
      settings: { multiple: true },
      steps: [
        { ref: "Role", action: "setValue", args: [["Viewer", "Editor"]] },
        { ref: "Role", action: "clear" },
      ],
    },
    { label: "Read the select", description: "Finds it by its label.", query: { text: "Role" } },
    {
      label: "List its options",
      description: "Returns every choice it has.",
      settings: { items: true },
      query: { within: "Role" },
    },
    {
      label: "Search an option",
      description: "Keeps the choices matching text.",
      settings: { items: true },
      query: { within: "Role", text: "ed" },
    },
    { label: "By kind", description: "Finds every select on the page.", query: { kind: "select" } },
    {
      label: "Unknown name",
      description: "Names a component that isn't there.",
      query: { within: "Team" },
    },
  ],
  notes: [
    'An agent addresses it by its label. `setValue` takes an option\'s label, and `onValueChange` then receives `details.source === "agent"`.',
    "An agent's `setValue` fails and the value stays for an unknown option, a disabled option, a disabled or read-only select, and a change the app cancels with `details.cancel()`.",
    "With `multiple`, `setValue` takes a list of labels. One label replaces the choices instead of adding to it, a second argument is ignored without an error, and a list holding a disabled option fails and changes nothing.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "The `Select` presents as `auto`: a popover on a desktop, a bottom sheet on a small touch screen, with 44 px options. Checked with touch emulation at 390 px, where tapping an option selects it and closes the sheet.",
  ],
  code: selectCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/select/select.bench");
    return { default: bench.SelectBench };
  }),
};

export { select };

import type { Experiment } from "@/lab/types";
import { ComboboxBench } from "@/lab/experiments/combobox/combobox.bench";
import { comboboxCode } from "@/lab/experiments/combobox/combobox.code";

const setFramework = (value: string) => ({
  ref: "Framework",
  action: "setValue",
  args: [value],
});

const combobox: Experiment = {
  id: "combobox",
  name: "Combobox",
  confirm: "Changes the framework",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its value and refuses changes." },
    { key: "required", label: "required", description: "The form needs a value." },
    { key: "multiple", label: "multiple", description: "Choices become removable chips." },
    {
      key: "items",
      label: "items as data",
      description: "The root knows the options while closed.",
    },
    { key: "autoHighlight", label: "autoHighlight", description: "Enter takes the first match." },
    { key: "custom", label: "allowCustomValue", description: "Unmatched text becomes the value." },
    { key: "clear", label: "clear button", description: "Adds a button that empties it." },
  ],
  examples: [
    {
      label: "Choose Remix",
      description: "Sets the value by the option's label.",
      steps: [setFramework("Remix")],
    },
    {
      label: "Ask for an unknown option",
      description: "Asks for a framework that isn't listed.",
      steps: [setFramework("Qwik")],
    },
    {
      label: "Ask for a disabled option",
      description: "Asks for an option that is disabled.",
      steps: [setFramework("Gatsby")],
    },
    {
      label: "Search the list",
      description: "Types into the input to filter.",
      steps: [{ ref: "Framework", action: "setQuery", args: ["n"] }],
    },
    {
      label: "Set, then check",
      description: "Chooses Astro, then expects it.",
      steps: [setFramework("Astro"), { ref: "Framework", action: "expect", args: ["Astro"] }],
    },
    {
      label: "Read the combobox",
      description: "Finds it by its label.",
      query: { text: "Framework" },
    },
    {
      label: "List its options",
      description: "Returns every choice it has.",
      query: { within: "Framework" },
    },
    {
      label: "Search an option",
      description: "Keeps the choices matching text.",
      query: { within: "Framework", text: "next" },
    },
    {
      label: "By kind",
      description: "Finds every combobox on the page.",
      query: { kind: "combobox" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label.",
    "An agent's `setValue` takes an option's label, and `onValueChange` then receives `details.source === \"agent\"`.",
    "An agent's `setValue` fails and the input stays empty for an unknown option, a disabled option, a disabled or read-only combobox, and a change the app cancels with `details.cancel()`.",
    "With `multiple`, a chosen option shows as a chip with a button named by its `aria-label`, `Remove <label>` here.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  code: comboboxCode,
  Bench: ComboboxBench,
};

export { combobox };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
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
      label: "Search, then choose",
      description: "Types ne to filter, then chooses Next.js, so no filter is left behind.",
      steps: [{ ref: "Framework", action: "setQuery", args: ["ne"] }, setFramework("Next.js")],
    },
    {
      label: "Set, then check",
      description: "Chooses Astro, then expects it.",
      steps: [setFramework("Astro"), { ref: "Framework", action: "expect", args: ["Astro"] }],
    },
    {
      label: "Choose two",
      description: "Sets a list of labels, shown as chips.",
      settings: { multiple: true },
      steps: [{ ref: "Framework", action: "setValue", args: [["Astro", "Remix"]] }],
    },
    {
      label: "Unknown in the list",
      description: "A list with an unknown label changes nothing.",
      settings: { multiple: true },
      steps: [{ ref: "Framework", action: "setValue", args: [["Remix", "Qwik"]] }],
    },
    {
      label: "Clear the choices",
      description: "Empties a multiple combobox.",
      settings: { multiple: true },
      steps: [
        { ref: "Framework", action: "setValue", args: [["Astro", "Remix"]] },
        { ref: "Framework", action: "clear" },
      ],
    },
    {
      label: "Read the combobox",
      description: "Finds it by its label.",
      query: { text: "Framework" },
    },
    {
      label: "List its options",
      description: "Returns every choice it has.",
      settings: { items: true },
      query: { within: "Framework" },
    },
    {
      label: "Search an option",
      description: "Keeps the choices matching text.",
      settings: { items: true },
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
    "With `multiple`, `setValue` takes a list of labels, and a list with an unknown label fails and changes nothing. `press` on a chip's `Remove <label>` button finds nothing to press: an agent removes a choice by setting the list again.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "The `Combobox` presents as `auto`: on a small touch screen the list is a bottom sheet with the input in its header, a steady height while filtering and 44 px options. Checked with touch emulation at 390 px.",
  ],
  code: comboboxCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/combobox/combobox.bench");
    return { default: bench.ComboboxBench };
  }),
};

export { combobox };

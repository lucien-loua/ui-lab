import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { listboxCode } from "@/lab/experiments/listbox/listbox.code";

const ref = "Email me about";
const setTopic = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const listbox: Experiment = {
  id: "listbox",
  name: "Listbox",
  confirm: "Changes the topics",
  controls: [
    { key: "multiple", label: "multiple", description: "Several topics can be selected." },
    {
      key: "deselectable",
      label: "deselectable",
      description: "Pressing the selected topic unselects it, in a single listbox.",
    },
    {
      key: "manual",
      label: 'activation="manual"',
      description: "Keys only move focus. Space or Enter selects.",
    },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its selection and refuses changes." },
    { key: "required", label: "required", description: "The form needs a selection." },
  ],
  examples: [
    {
      label: "Choose Reactions",
      description: "Selects a topic by its label.",
      steps: [setTopic("Reactions")],
    },
    {
      label: "Ask for an unknown topic",
      description: "Asks for a topic that isn't listed.",
      steps: [setTopic("Newsletter")],
    },
    {
      label: "Ask for a disabled topic",
      description: "Asks for Billing, which is disabled.",
      steps: [setTopic("Billing")],
    },
    {
      label: "Choose two",
      description: "Selects a list of labels.",
      settings: { multiple: true },
      steps: [setTopic(["Comments", "Reactions"])],
    },
    {
      label: "Select all",
      description: "Selects every topic that isn't disabled.",
      settings: { multiple: true },
      steps: [{ ref, action: "selectAll" }],
    },
    {
      label: "Clear it",
      description: "Empties the selection.",
      steps: [{ ref, action: "clear" }],
    },
    {
      label: "Empty a single listbox",
      description: "Sets null on a listbox that isn't deselectable.",
      steps: [setTopic(null)],
    },
    {
      label: "Read the listbox",
      description: "Finds it by its label, with its topics.",
      query: { within: ref },
    },
    {
      label: "By kind",
      description: "Finds every listbox on the page.",
      query: { kind: "listbox" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label, with `setValue`, `clear` and `selectAll`, and its topics in `items` without opening anything.",
    "An agent's `setValue` takes a topic's label, and `onValueChange` then receives `details.source === \"agent\"`. With `multiple` it takes a list of labels, and a single label becomes a one-item list.",
    "`setValue` fails and changes nothing for a topic that isn't listed, for a number, and for a disabled topic, and the message lists the topics. In a list, one bad label fails the whole step.",
    "A single listbox that isn't `deselectable` can still be emptied by an agent, with `setValue` null or with `clear`: only a person pressing the selected topic is held back. `selectAll` selects every topic that isn't disabled with `multiple`, and does nothing in a single listbox.",
    "A single listbox refuses a list, with `takes one item, not a list`.",
    "There is no `press` for a topic. Manual activation changes nothing for an agent.",
    "While it is `disabled` or `readOnly`, it offers no action, and `setValue` fails with `takes no setValue now`. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the selection stays.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the lab's `Choose two` example selects Comments and Reactions, and `Select all` selects the four topics that aren't disabled, with Billing left dimmed.",
    "With the keyboard, ArrowDown moves between the 28 px options and Shift with an arrow extends the selection. Focus is on the option, not on the list, so the list shows no ring: the option gets a 1 px inner line at 50 %, since its fill alone was about 1.3:1 against the list.",
    "In right to left the check mark moves to the start side of each option. At 390 px the list stays 256 px wide and nothing scrolls sideways.",
    "Not checked: the light theme, a list long enough to scroll, and touch.",
  ],
  code: listboxCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/listbox/listbox.bench");
    return { default: bench.ListboxBench };
  }),
};

export { listbox };

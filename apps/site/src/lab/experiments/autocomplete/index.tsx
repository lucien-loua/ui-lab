import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { autocompleteCode } from "@/lab/experiments/autocomplete/autocomplete.code";

const ref = "Favorite fruit";
const setFruit = (value: string) => ({ ref, action: "setValue", args: [value] });

const autocomplete: Experiment = {
  id: "autocomplete",
  name: "Autocomplete",
  confirm: "Changes the fruit",
  controls: [
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its text and refuses changes." },
    { key: "required", label: "required", description: "The form needs some text." },
    { key: "autoHighlight", label: "autoHighlight", description: "Enter takes the first match." },
    {
      key: "inline",
      label: "inlineComplete",
      description: "Typing completes the text with the first match.",
    },
    {
      key: "openOnFocus",
      label: "openOnFocus",
      description: "The suggestions open when the field gets focus.",
    },
    {
      key: "clear",
      label: "clear and trigger",
      description: "Adds a button that empties it and one that opens the suggestions.",
    },
  ],
  examples: [
    {
      label: "Choose Mango",
      description: "Sets the text to a suggestion.",
      steps: [setFruit("Mango")],
    },
    {
      label: "Type free text",
      description: "Sets text that isn't a suggestion: it is a valid value.",
      steps: [setFruit("Kiwi"), { ref, action: "expect", args: ["Kiwi"] }],
    },
    {
      label: "Ask for a disabled suggestion",
      description: "Sets the text of a suggestion a person can't choose.",
      steps: [setFruit("Durian")],
    },
    {
      label: "Clear it",
      description: "Fills the text, then empties it.",
      steps: [setFruit("Mango"), { ref, action: "clear" }],
    },
    {
      label: "Open the suggestions",
      description: "Opens the list.",
      steps: [{ ref, action: "setOpen", args: [true] }],
    },
    {
      label: "Read the suggestions",
      description:
        "Lists its suggestions. They are only there while it is open: run Open the suggestions first.",
      query: { within: ref },
    },
    {
      label: "Search a suggestion",
      description: "Keeps the suggestions matching text.",
      query: { within: ref, text: "pe" },
    },
    {
      label: "By kind",
      description: "Finds every autocomplete on the page.",
      query: { kind: "autocomplete" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists it once, under its label, with `setOpen`, `setValue` and `clear`.",
    "An agent's `setValue` takes the text, and `onValueChange` then receives `details.source === \"agent\"`. Any text is valid, so a text that isn't a suggestion, and the text of a disabled suggestion, both go in: a disabled suggestion keeps only a person from choosing it. A number becomes its text.",
    "It has no `press` or `select` for a suggestion: an agent chooses one by setting its text.",
    "Once open, `query({ within })` lists the suggestions, with `text` to narrow them. After `setValue` the list shows every suggestion again, with the typed text as `query`, while the page hides the ones that don't match: filter with `text`.",
    "While it is `disabled` or `readOnly`, it offers no action, and `setValue` fails with `takes no setValue now`. When the app cancels the agent's change with `details.cancel()`, `setValue` fails with `didn't take` and the text stays.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, typing `pe` opens a list as wide as the field with only Peach in it, and ArrowDown then Enter fills `Peach` and closes it. The lab's `Choose Mango` example sets the field to `Mango`.",
    "With `inlineComplete`, typing `ma` gives `mango`, with `ngo` selected: it keeps the casing that was typed, not the suggestion's `Mango`, and ArrowRight accepts it as `mango`.",
    "The input shows its focus ring after a key press (a 1 px inner line and a 3 px ring, both at 50 %). The trigger isn't in the Tab order, and the clear button isn't there while the field is empty.",
    "In right to left the clear and trigger buttons move to the left of the field, the text and the suggestions align right, and the disabled suggestion is dimmed. At 390 px the list stays inside the frame (67 to 323 px) and nothing scrolls sideways.",
    "Not checked: the `presentation` sheet on a touch screen, and the light theme.",
  ],
  code: autocompleteCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/autocomplete/autocomplete.bench");
    return { default: bench.AutocompleteBench };
  }),
};

export { autocomplete };

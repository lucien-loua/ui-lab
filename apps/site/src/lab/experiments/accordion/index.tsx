import type { Experiment } from "@/lab/types";
import { AccordionBench } from "@/lab/experiments/accordion/accordion.bench";
import { accordionCode } from "@/lab/experiments/accordion/accordion.code";

const accordion: Experiment = {
  id: "accordion",
  name: "Accordion",
  confirm: "Changes the payment section",
  controls: [
    { key: "multiple", label: "multiple", description: "Several sections stay open." },
    {
      key: "keepOpen",
      label: "collapsible={false}",
      description: "The open section stays open until another replaces it.",
    },
    {
      key: "unmount",
      label: "keepMounted={false}",
      description: "Closed sections leave the page, and what was typed in them is lost.",
    },
    { key: "disabled", label: "disabled", description: "The Payment section and its field." },
  ],
  examples: [
    {
      label: "Open Alerts only",
      description: "Sets the open sections by their titles.",
      steps: [{ ref: "Account settings", action: "setValue", args: [["Alerts"]] }],
    },
    {
      label: "Open Alerts",
      description: "Opens a section by naming it.",
      steps: [{ ref: "Alerts", action: "open" }],
    },
    {
      label: "Open, then close Alerts",
      description: "Opens Alerts, then closes it.",
      settings: { keepOpen: false },
      steps: [
        { ref: "Account settings", action: "open", args: ["Alerts"] },
        { ref: "Account settings", action: "close", args: ["Alerts"] },
      ],
    },
    {
      label: "toggle",
      description: "Opens Alerts when closed, closes it when open.",
      steps: [{ ref: "Account settings", action: "toggle", args: ["Alerts"] }],
    },
    {
      label: "openAll",
      description: "Opens every enabled section.",
      settings: { multiple: true },
      steps: [{ ref: "Account settings", action: "openAll" }],
    },
    {
      label: "closeAll",
      description: "Closes every section that may close.",
      settings: { multiple: true, keepOpen: false },
      steps: [
        { ref: "Account settings", action: "openAll" },
        { ref: "Account settings", action: "closeAll" },
      ],
    },
    {
      label: "Behind a closed section",
      description: "Turns on a switch in a closed section, then checks it.",
      steps: [
        { ref: "Weekly digest", action: "setChecked", args: [true] },
        { ref: "Weekly digest", action: "expect", args: [true] },
      ],
    },
    {
      label: "List the sections",
      description: "Returns each section as a choice.",
      query: { within: "Account settings" },
    },
    {
      label: "Look behind sections",
      description: "Reads what closed sections hold.",
      query: { text: "Weekly digest", closed: true },
    },
  ],
  notes: [
    'The agent sees one `accordion` with `setValue`, `open`, `close`, `toggle`, `openAll` and `closeAll`, named by `aria-label` (rendered as a `fieldset`, a group, so the name is valid ARIA). A step can also name a section: `{ ref: "Alerts", action: "open" }`.',
    "Section titles are accepted as arguments, but `query` with `within` returns each choice's value as its label (`alerts`), while the snapshot shows the title (`Alerts`) (ui-sdk 0.1.0-beta.20).",
    "Without `multiple`, `setValue` with two sections keeps the first and the step succeeds. With `multiple`, pass one array: a second argument is ignored without an error.",
    "Opening an open section, closing a closed one, and `close` or `closeAll` with `collapsible={false}` succeed and change nothing: check the accordion's value with `expect` or a snapshot.",
    'To reach a field in a closed section, the bridge opens sections until it finds it, and `onValueChange` receives each change with `source: "agent"`. With `keepMounted={false}`, what was set is lost once the section closes.',
    "A disabled section stays closed to an agent, its fields included.",
    "A section marked with `data-agent-confirm`, on its item or its trigger, stays closed: a step on its field fails without asking. A step that opens it by name asks the person.",
    "When the app cancels a change, `setValue` and `toggle` fail the step, but `open`, `close`, `openAll` and `closeAll` report success with nothing changed: follow them with `expect` or a snapshot.",
    "`openAll` skips a disabled section, and a step that opens it fails with `is disabled now`.",
  ],
  browserNotes: [
    "In Chrome, `openAll` without `multiple` reports success and changes nothing. The jsdom tests see it fail instead.",
    "In Chrome, a closed section kept with `keepMounted` is opened before the agent changes its field, and a disabled or marked one is left closed. jsdom lets the agent change those fields where they are, so no test covers this.",
    "A focused title has a ring with room around its text, and the rings of a switch or a field in a panel aren't clipped, at the top and sides included.",
    "A panel opens and closes in one continuous height animation, and the titles above it stay in place.",
    "In right to left the chevrons move to the other side by themselves. At 390 px nothing scrolls sideways.",
  ],
  code: accordionCode,
  Bench: AccordionBench,
};

export { accordion };

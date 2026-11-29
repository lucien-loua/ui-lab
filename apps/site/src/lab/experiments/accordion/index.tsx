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
      label: "setValue",
      description: "Sets the open sections by their titles.",
      steps: [{ ref: "Account settings", action: "setValue", args: [["Alerts"]] }],
    },
    {
      label: "open",
      description: "Opens a section by naming it.",
      steps: [{ ref: "Alerts", action: "open" }],
    },
    {
      label: "close",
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
    'The agent sees one `accordion` with `setValue`, `open`, `close`, `toggle`, `openAll` and `closeAll`, named by `aria-label` (with `role="group"` so the name is valid ARIA). A step can also name a section: `{ ref: "Alerts", action: "open" }`.',
    "Section titles are accepted as arguments, but `query` with `within` returns each choice's value as its label (`alerts`), while the snapshot shows the title (`Alerts`) (ui-sdk 0.1.0-beta.19).",
    "Without `multiple`, `setValue` with two sections keeps the first and the step succeeds. With `multiple`, pass one array: a second argument is ignored without an error. `openAll` without `multiple` fails.",
    "Opening an open section, closing a closed one, and `close` or `closeAll` with `collapsible={false}` succeed and change nothing: check the accordion's value with `expect` or a snapshot.",
    'With `keepMounted`, an agent fills a field in a closed section where it is: the section stays closed and `onValueChange` isn\'t called. With `keepMounted={false}` the bridge opens sections to find it, `onValueChange` receives each change with `source: "agent"`, and what was set is lost once the section closes.',
    "With `keepMounted`, a disabled section doesn't protect its content: the agent fills a field inside it. Disable the fields too, as this bench does.",
    "Put `data-agent-confirm` on the `AccordionItem`. On the trigger alone it guards opening the section, but with `keepMounted` the agent changes the fields inside without asking.",
    "When the app cancels a change, `setValue` fails the step, but `open`, `close`, `toggle` and `openAll` report success with nothing changed: follow them with `expect` or a snapshot.",
    "`openAll` skips a disabled section, and a step that opens it fails with `is disabled now`. A section behind a mark stays closed until the person agrees.",
  ],
  browserNotes: [
    "A focused title has a ring with room around its text, and the rings of a switch or a field in a panel aren't clipped, at the top and sides included.",
    "A panel opens and closes in one continuous height animation, and the titles above it stay in place.",
    "In right to left the chevrons move to the other side by themselves. At 390 px nothing scrolls sideways.",
  ],
  code: accordionCode,
  Bench: AccordionBench,
};

export { accordion };

import type { Experiment } from "@/lab/types";
import { TabsBench } from "@/lab/experiments/tabs/tabs.bench";
import { tabsCode } from "@/lab/experiments/tabs/tabs.code";

const tabs: Experiment = {
  id: "tabs",
  name: "Tabs",
  confirm: "Changes the settings tab",
  controls: [
    {
      key: "keepMounted",
      label: "keepMounted",
      description: "Hidden panels stay in the page.",
    },
    { key: "disabled", label: "disabled", description: "The Billing tab can't be selected." },
    { key: "manual", label: "activation manual", description: "Arrow keys focus, Enter selects." },
    {
      key: "vertical",
      label: "orientation vertical",
      description: "Up and down move between tabs.",
    },
  ],
  examples: [
    {
      label: "Press a tab",
      description: "Selects Notifications by its text.",
      steps: [{ ref: "Notifications", action: "press" }],
    },
    {
      label: "Select by label",
      description: "Sets the tabs' value with a tab's label.",
      steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }],
    },
    {
      label: "Behind a closed tab",
      description: "Turns on a switch that sits on another tab.",
      steps: [{ ref: "Weekly digest", action: "setChecked", args: [true] }],
    },
    {
      label: "Ambiguous name",
      description: "Names a switch that two tabs hold.",
      steps: [{ ref: "Email me", action: "setChecked", args: [true] }],
    },
    {
      label: "Place, then name",
      description: "Picks the Billing one with Tab > Name.",
      steps: [{ ref: "Billing > Email me", action: "setChecked", args: [true] }],
    },
    {
      label: "Unknown name",
      description: "The error lists what the closed tabs hold.",
      steps: [{ ref: "Coupon", action: "setValue", args: ["SPRING"] }],
    },
    {
      label: "List the tabs",
      description: "Returns each tab as a choice.",
      query: { within: "Settings" },
    },
    {
      label: "Look behind tabs",
      description: "Opens each closed tab to read it.",
      query: { text: "Weekly digest", closed: true },
    },
  ],
  notes: [
    "The snapshot shows the selected panel, and ends with an entry of kind `closed` that names the other tabs, with a `note` telling the agent that one `act` can reach what they hold.",
    "An agent selects a tab with `press` on its text, or `setValue` on the tab list's label with a tab's label or value.",
    "A step reaches a component behind a closed tab: the bridge selects that tab, runs the step and leaves it selected. The step's `changes` list the tab first.",
    'Looking behind tabs selects each one and puts the selection back, and `onValueChange` receives every change with `source: "agent"`: a step on an unknown name fires it 4 times with 3 tabs. Keep side effects of a tab change out of that callback, or check `details.source`.',
    'A name that isn\'t there fails with what the closed tabs hold. A name two tabs hold fails too; `"Billing > Email me"` picks one.',
    "A disabled tab is neither selected nor looked behind. A tab change the app cancels also blocks the steps behind it.",
    "`query` with `closed: true` reads behind the tabs and puts the selection back; its entries carry `offPage: true` and the tab as `section`.",
  ],
  code: tabsCode,
  Bench: TabsBench,
};

export { tabs };

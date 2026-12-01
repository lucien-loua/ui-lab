import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { tabsCode } from "@/lab/experiments/tabs/tabs.code";

const tabs: Experiment = {
  id: "tabs",
  name: "Tabs",
  confirm: "Changes the settings tab",
  controls: [
    {
      key: "unmount",
      label: "keepMounted={false}",
      description: "Hidden panels leave the page, and what was typed in them is lost.",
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
      description:
        "Turns on a switch that sits on another tab; with keepMounted the tab stays as it is.",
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
      description: "The error says where the name could be.",
      steps: [{ ref: "Coupon", action: "setValue", args: ["SPRING"] }],
    },
    {
      label: "List the tabs",
      description: "Returns each tab as a choice.",
      query: { within: "Settings" },
    },
    {
      label: "Look behind tabs",
      description: "Reads what the other tabs hold.",
      query: { text: "Weekly digest", closed: true },
    },
  ],
  notes: [
    "Panels use `keepMounted`, so a switch or a value the agent set in a tab is still there after other tabs are selected. With `keepMounted={false}` the tab the bridge opened unmounts once the agent moves on, and the switch it turned on is off again.",
    "The snapshot lists what every panel holds, each entry carrying the tab as `section`, and ends with an entry of kind `closed` that names the other tabs. With `keepMounted={false}` only the selected panel is listed.",
    "An agent selects a tab with `press` on its text, or `setValue` on the tab list's label with a tab's label or value.",
    "A step on a control in another panel sets it where it is and leaves the selected tab alone, and `onValueChange` isn't called, so the person sees no tab change. With `keepMounted={false}` the bridge selects that tab, runs the step and leaves it selected; the step's `changes` list the tab first.",
    'With `keepMounted={false}`, looking behind tabs selects each one and puts the selection back, and `onValueChange` receives every change with `source: "agent"`: a step on an unknown name fires it 4 times with 3 tabs. Keep side effects of a tab change out of that callback, or check `details.source`.',
    'A name two tabs hold fails with both listed; `"Billing > Email me"` picks one. With `keepMounted={false}` a name that isn\'t there fails with what the closed tabs hold.',
    "A disabled tab is neither selected nor looked behind. With `keepMounted={false}`, a tab change the app cancels also blocks the steps behind it.",
    "With `keepMounted={false}`, `query` with `closed: true` reads behind the tabs and puts the selection back; its entries carry `offPage: true` and the tab as `section`.",
  ],
  code: tabsCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/tabs/tabs.bench");
    return { default: bench.TabsBench };
  }),
};

export { tabs };

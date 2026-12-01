import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { navigationMenuCode } from "@/lab/experiments/navigation-menu/navigation-menu.code";

const ref = "Main";
const press = (link: string) => ({ ref: link, action: "press" });
const page = (value: string) => ({ ref: "Page", action: "expect", args: [value] });
const setValue = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const navigationMenu: Experiment = {
  id: "navigation-menu",
  name: "Navigation Menu",
  confirm: "Leaves this page",
  controls: [
    { key: "vertical", label: 'orientation="vertical"', description: "The menu runs down." },
    {
      key: "clickOnly",
      label: "openOnHover={false}",
      description: "Only a press opens a panel.",
    },
  ],
  examples: [
    {
      label: "Follow a link",
      description: "Presses a link in a closed panel.",
      steps: [press("Billing"), page("Billing")],
    },
    {
      label: "Top-level link",
      description: "Presses the link beside the panels.",
      steps: [press("Pricing"), page("Pricing")],
    },
    {
      label: "Open a panel",
      description: "Opens Resources, then closes it.",
      steps: [setValue("resources"), { ref, action: "close" }],
    },
    {
      label: "Disabled section",
      description: "Asks for the panel of a disabled trigger.",
      steps: [setValue("enterprise")],
    },
    {
      label: "Unknown section",
      description: "Asks for a panel that doesn't exist.",
      steps: [setValue("careers")],
    },
    {
      label: "Read the menu",
      description: "Lists the sections.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `navigation-menu` named by its `aria-label`, with the open `value`, its `items`, `setValue` and `close`. The items are the ones that open a panel.",
    "Left alone, ui-sdk lists no link: an agent can't press one, in a panel or at the top level. This `NavigationMenuLink` is also a `button` to an agent, with `press`, and stays a link.",
    "A link in a closed panel isn't listed. A `press` by its name opens panels until it finds it, so `onValueChange` runs several times, and a refused step can leave a panel open.",
    "`setValue` refuses a value no item has, a number and a disabled trigger's item.",
    "When the app cancels the agent's change with `details.cancel()`, opening a panel fails, and so does a link inside it. A top-level link still follows.",
    "Under `data-agent-confirm` on the `NavigationMenu`, the bridge's `allow` receives `step.confirm` to open a panel and to press a link.",
  ],
  browserNotes: [
    "A press or resting the pointer opens a panel, and with `openOnHover={false}` resting does nothing. A press on a link follows it and closes the panel.",
    "Enter opens a panel, Tab moves into it, the arrows move between its links and Escape closes it. A focused trigger and link show a 3 px ring and a 1 px inner line, which they lacked.",
    "The examples gave the same results as the tests, with and without cancel. With cancel, a `press` on a link in a closed panel took more than 2.5 seconds to fail, as it tried each panel.",
    "Checked in dark, light, right to left, vertical and at 390 px, where the row wraps onto two lines and nothing scrolls sideways. An open panel covers the second line.",
    "Not checked: touch, a screen reader, a router's link, an indicator, and the animation between panels.",
  ],
  code: navigationMenuCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/navigation-menu/navigation-menu.bench");
    return { default: bench.NavigationMenuBench };
  }),
};

export { navigationMenu };

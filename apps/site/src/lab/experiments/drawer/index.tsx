import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { drawerCode } from "@/lab/experiments/drawer/drawer.code";

const drawerRef = "Filters";
const setOpen = (open: boolean) => ({ ref: drawerRef, action: "setOpen", args: [open] });
const snapTo = (point: number | string) => ({
  ref: drawerRef,
  action: "setSnapPoint",
  args: [point],
});

const drawer: Experiment = {
  id: "drawer",
  name: "Drawer",
  confirm: "Opens, moves or closes the drawer",
  controls: [
    { key: "bottom", label: 'side="bottom"', description: "Slides up from the bottom edge." },
    {
      key: "snapPoints",
      label: 'snapPoints={["19rem", 1]}',
      description: "A bottom sheet resting at 19rem or full height, with a handle.",
      needsHeight: true,
    },
    {
      key: "modalAbove",
      label: 'modalAbove="19rem"',
      description: "The page stays usable at 19rem. Adds the snap points.",
      needsHeight: true,
    },
    {
      key: "nonModal",
      label: "modal={false}",
      description: "Sits beside the page.",
    },
    {
      key: "locked",
      label: "dismissible={false}",
      description: "Escape, outside presses and swipes don't close it.",
    },
  ],
  examples: [
    { label: "Open it", description: "Opens the drawer.", steps: [setOpen(true)] },
    {
      label: "Set a price and apply",
      description: "Opens it, changes the price, presses Apply, then checks the price.",
      steps: [
        setOpen(true),
        { ref: "Max price", action: "setValue", args: ["80"] },
        { ref: drawerRef, action: "press", args: ["Apply"] },
        { ref: "Price limit", action: "expect", args: ["$80"] },
      ],
    },
    {
      label: "Snap to all",
      description: "Opens it if needed, then moves it to 1.",
      settings: { snapPoints: true },
      steps: [setOpen(true), snapTo(1)],
    },
    {
      label: "Snap to 0.75",
      description: "A point that isn't in snapPoints.",
      settings: { snapPoints: true },
      steps: [setOpen(true), snapTo(0.75)],
    },
    {
      label: "Press the handle",
      description: "Opens it if needed, then moves to the next snap point.",
      settings: { snapPoints: true },
      steps: [setOpen(true), { ref: drawerRef, action: "press", args: ["Resize filters"] }],
    },
    {
      label: "Edit behind it",
      description: "Changes the search under the open drawer.",
      steps: [{ ref: "Search", action: "setValue", args: ["Floor lamps"] }],
    },
    { label: "Close it", description: "Closes the drawer.", steps: [setOpen(false)] },
    { label: "Read the drawer", description: "Finds it by its name.", query: { text: "Filters" } },
  ],
  notes: [
    "The applied price is a read-only Input named Price limit, so the agent can check it with `expect`. Its name avoids the words of the drawer's own Max price field, because a name is matched by whole words: Max price would otherwise name both.",
    "Closed, an agent sees one component with `setOpen`, `setSnapPoint` and `press`, named by its trigger.",
    'The title repeats the trigger\'s text, so the agent keeps one name before and after the drawer opens. Open, it lists its text (title, description and field labels), its buttons and the fields inside it. Its `snapPoint` reads `"content"` without `snapPoints`.',
    'A Close part\'s `value` reaches `onOpenChange` as `details.returnValue`, with `details.source === "agent"`, so one call can fill the drawer and apply it.',
    "`setSnapPoint` moves an open drawer to one of its `snapPoints`. The snapshot doesn't list them, and a Handle shows up as one more button.",
    "`setSnapPoint` also takes a value that isn't in `snapPoints`, like `0.75`, reports it, and passes it to `onSnapPointChange`, while the sheet stays where it was. The test for this is marked as failing.",
    "Max price is a Number Input, so text like `cheap` is refused and the price stays. A text field would take it.",
    "`setOpen(false)` closes it even with `dismissible={false}`.",
    "When the app cancels the change with `details.cancel()`, the drawer stays closed and the step fails.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm` for each step, and a refusal leaves the drawer closed.",
    "Left alone, ui-sdk's `setOpen` opens a drawer whose trigger is disabled (vercel-labs/ui#1656). This `Drawer` cancels that while every `DrawerTrigger` inside it is disabled. A trigger outside it, connected by a controller, isn't checked.",
  ],
  browserNotes: [
    'It opens at the first of its `snapPoints`, when the sheet is at least that large: a point can\'t be larger than the sheet, so the bench sizes it to its own height minus 3rem (`100dvh-3rem` in an app). jsdom, which measures nothing, reports `"content"`.',
    'Modal, the default: a later call on Search fails with `Search (c17) is behind Filters (c19), which is open.` With `modalAbove="19rem"`, the agent can change Search while the drawer rests at 19rem, and is stopped once it moves to 1.',
    "With `modal={false}`, the agent can change the field beside the open drawer.",
    "With `dismissible={false}`, Escape from a person leaves it open, and the agent's `setOpen(false)` closes it.",
    'A Handle press moves 19rem → 1 and wraps back, as the docs say. `side="start"` opens from the right in a right-to-left page.',
    "Make the first snap point a length that holds the footer and what's above it. As a fraction (`0.5`), a short window left the lifted footer over the field. Turning the snap points on in the settings closes the lab's bottom panel to give the sheet room.",
    "Below its largest snap point the sheet's bottom is off screen, footer included. `--drawer-progress` is set on the sheet and doesn't inherit, so the sheet turns it into `--footer-lift` and the footer rises by the hidden part.",
    "The viewport and backdrop are popovers fixed to the window, even with `container`, so they cover the lab's console and panels. The bench measures its own area into `--bench-*` variables and gives the backdrop and the viewport those edges; the viewport sets its inset inline, so only an important class overrides it. It follows the bench when a panel is resized or collapsed. An app has no such need and keeps the window.",
    "The lab also lets presses through its backdrop and passes its panels to `persistentElements`.",
  ],
  code: drawerCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/drawer/drawer.bench");
    return { default: bench.DrawerBench };
  }),
};

export { drawer };

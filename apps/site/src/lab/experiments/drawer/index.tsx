import type { Experiment } from "@/lab/types";
import { DrawerBench } from "@/lab/experiments/drawer/drawer.bench";
import { drawerCode } from "@/lab/experiments/drawer/drawer.code";

const drawerRef = "Refine";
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
      label: "snapPoints={[0.5, 1]}",
      description: "A bottom sheet resting at half or all of the screen, with a handle.",
    },
    {
      key: "modalAbove",
      label: "modalAbove={0.5}",
      description: "The page stays usable at half. Adds the snap points.",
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
    {
      label: "Open by the trigger",
      description: "Opens it by the trigger's text.",
      steps: [{ ref: "Filters", action: "setOpen", args: [true] }],
    },
    { label: "Open by the title", description: "Opens it by its title.", steps: [setOpen(true)] },
    {
      label: "Set a price and apply",
      description: "Opens it, changes the price, presses Apply.",
      steps: [
        { ref: "Filters", action: "setOpen", args: [true] },
        { ref: "Max price", action: "setValue", args: ["80"] },
        { ref: drawerRef, action: "press", args: ["Apply"] },
      ],
    },
    {
      label: "Snap to all",
      description: "Moves an open drawer to 1.",
      steps: [snapTo(1)],
    },
    {
      label: "Snap to 0.75",
      description: "A point that isn't in snapPoints.",
      steps: [snapTo(0.75)],
    },
    {
      label: "Press the handle",
      description: "Moves to the next snap point.",
      steps: [{ ref: drawerRef, action: "press", args: ["Resize filters"] }],
    },
    {
      label: "Edit behind it",
      description: "Changes the search under the open drawer.",
      steps: [{ ref: "Search", action: "setValue", args: ["Floor lamps"] }],
    },
    { label: "Close it", description: "Closes the drawer.", steps: [setOpen(false)] },
    { label: "Read the drawer", description: "Finds it by its name.", query: { text: "Refine" } },
  ],
  notes: [
    "Closed, an agent sees one component with `setOpen`, `setSnapPoint` and `press`, named by its trigger. Unlike Dialog, it can't be opened by its title while closed.",
    'Once open, it\'s named by its title, and lists its text (title, description and field labels), its buttons and the fields inside it. Its `snapPoint` reads `"content"` without `snapPoints`.',
    'A Close part\'s `value` reaches `onOpenChange` as `details.returnValue`, with `details.source === "agent"`, so one call can fill the drawer and apply it.',
    "`setSnapPoint` moves an open drawer to one of its `snapPoints`. The snapshot doesn't list them, and a Handle shows up as one more button.",
    "`setSnapPoint` also takes a value that isn't in `snapPoints`, like `0.75`, reports it, and passes it to `onSnapPointChange`, while the sheet stays where it was. The test for this is marked as failing.",
    "`setOpen(false)` closes it even with `dismissible={false}`.",
    "When the app cancels the change with `details.cancel()`, the drawer stays closed and the step fails.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm` for each step, and a refusal leaves the drawer closed.",
  ],
  browserNotes: [
    'It opens at the first of its `snapPoints`, when the sheet is at least that large: a point can\'t be larger than the sheet, so the bench sizes it to `h-[calc(100dvh-3rem)]`. jsdom, which measures nothing, reports `"content"`.',
    "Modal, the default: a later call on Search fails with `Search (c17) is behind Refine (c19), which is open.` With `modalAbove={0.5}`, the agent can change Search while the drawer rests at 0.5, and is stopped once it moves to 1.",
    "With `modal={false}`, the agent can change the field beside the open drawer.",
    "With `dismissible={false}`, Escape from a person leaves it open, and the agent's `setOpen(false)` closes it.",
    'A Handle press moves 0.5 → 1 and wraps back, as the docs say. `side="start"` opens from the right in a right-to-left page.',
    "Below its largest snap point the sheet's bottom is off screen, footer included. `--drawer-progress` is set on the sheet and doesn't inherit, so the sheet turns it into `--footer-lift` and the footer rises by the hidden part.",
    "The viewport and backdrop are popovers fixed to the window, even with `container`, so the drawer can't be kept inside the bench. The lab lets presses through its backdrop and passes its panels to `persistentElements`.",
  ],
  code: drawerCode,
  Bench: DrawerBench,
};

export { drawer };

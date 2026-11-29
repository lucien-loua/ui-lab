import type { Experiment } from "@/lab/types";
import { MenuBench } from "@/lab/experiments/menu/menu.bench";
import { menuCode } from "@/lab/experiments/menu/menu.code";

const working = { disabled: false, archived: false, fails: false };
const press = (item: string, ref = "Actions") => ({ ref, action: "press", args: [item] });
const outcome = (text: string) => ({ ref: "Outcome", action: "expect", args: [text] });

const menu: Experiment = {
  id: "menu",
  name: "Menu",
  confirm: "Deletes the project",
  controls: [
    { key: "disabled", label: "disabled trigger", description: "Nobody can open it." },
    { key: "archived", label: "disabled item", description: "Archive can't be chosen." },
    { key: "fails", label: "duplicate fails", description: "The request rejects." },
  ],
  examples: [
    {
      label: "Choose an item",
      description: "Opens the menu, runs Archive, then checks the app's outcome.",
      settings: working,
      steps: [press("Archive"), outcome("Archived")],
    },
    {
      label: "Into a submenu",
      description: "Opens Share, then runs the item inside it.",
      settings: working,
      steps: [press("Share"), press("Email link", "Share"), outcome("Link emailed")],
    },
    {
      label: "Toggle an item",
      description: "Presses a checkbox item. An agent can't read whether it was checked.",
      settings: working,
      steps: [press("Show grid"), outcome("Grid shown")],
    },
    {
      label: "Disabled item",
      description: "Archive is refused.",
      settings: { ...working, archived: true },
      steps: [press("Archive")],
    },
    {
      label: "Disabled trigger",
      description: "Nothing runs: the component refuses to open.",
      settings: { ...working, disabled: true },
      steps: [{ ref: "Actions", action: "setOpen", args: [true] }],
    },
    {
      label: "A failing action",
      description: "The press succeeds although the request rejects. Read Outcome next.",
      settings: { ...working, fails: true },
      steps: [press("Duplicate")],
    },
    {
      label: "Open it",
      description: "Lists the items as buttons.",
      settings: working,
      steps: [{ ref: "Actions", action: "setOpen", args: [true] }],
    },
  ],
  notes: [
    "Closed, an agent sees one `menu` with `setOpen` and `press`, named by its trigger. `press` with an item's text opens the menu, runs the item and closes it.",
    "A submenu is a second `menu`, named by its sub-trigger, once its parent is open: press the sub-trigger, then press the item on the submenu.",
    "Items show as the menu's `buttons`, checkbox and radio items included, with no checked state: a press toggles blind. Show the state somewhere the agent can read, like a read-only field.",
    "A disabled item is refused with `is disabled now`.",
    "`press` succeeds before an item's async action settles, and still succeeds when it rejects (vercel-labs/ui#1561). An `expect` in the same call can come too early: read what the app shows in the next call.",
    "Left alone, ui-sdk's `setOpen` opens a menu whose trigger is disabled, or a submenu or context area that is. This `Menu` and `MenuSub` cancel that. A trigger outside the menu, connected by a controller, isn't checked.",
    "`data-agent-confirm` goes on the item that needs a person: a refusal leaves the menu closed.",
  ],
  browserNotes: [
    "An item is 28 px high. Destructive text on the translucent menu is at 5.49:1 in light and 15.24:1 in dark, and 4.58:1 or more while highlighted.",
    "Arrows, Home and End move through the items, ArrowRight opens a submenu, and choosing an item returns focus to the trigger. A pending item is dimmed with the progress cursor, and the menu closes once it resolves.",
    "In right to left the menu lines up with the trigger's other edge and the submenu arrow turns around.",
    "On a small touch screen it's a bottom sheet with 44 px items, and a submenu opens in its place. Checked with touch emulation at 390 px. The bench raises the sheet over the lab panels, which an app has no need to do.",
  ],
  code: menuCode,
  Bench: MenuBench,
};

export { menu };

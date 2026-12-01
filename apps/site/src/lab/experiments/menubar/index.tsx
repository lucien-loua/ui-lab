import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { menubarCode } from "@/lab/experiments/menubar/menubar.code";

const press = (menu: string, item: string) => ({ ref: menu, action: "press", args: [item] });

const menubar: Experiment = {
  id: "menubar",
  name: "Menubar",
  confirm: "Deletes the document",
  controls: [
    { key: "disabled", label: "disabled", description: "The bar opens no menu." },
    {
      key: "editDisabled",
      label: "disabled trigger",
      description: "The Edit menu can't be opened.",
    },
  ],
  examples: [
    {
      label: "Open File",
      description: "Opens the File menu and lists its items.",
      steps: [{ ref: "File", action: "setOpen", args: [true] }],
    },
    {
      label: "Switch to Edit",
      description: "Opens File, then Edit, which closes File.",
      steps: [
        { ref: "File", action: "setOpen", args: [true] },
        { ref: "Edit", action: "setOpen", args: [true] },
      ],
    },
    {
      label: "Choose New document",
      description: "Presses an item: it opens the menu, runs the item and closes it.",
      steps: [press("File", "New document")],
    },
    {
      label: "Open a recent file",
      description: "Opens the submenu, then presses an item in it.",
      steps: [press("File", "Open recent"), press("Open recent", "Q3 roadmap")],
    },
    {
      label: "A disabled item",
      description: "Presses Redo, which is disabled. The run ends failed.",
      steps: [press("Edit", "Redo")],
    },
    {
      label: "Toggle the ruler",
      description: "Presses a checkbox item, then reads Ruler.",
      steps: [press("View", "Show ruler"), { ref: "Ruler", action: "expect", args: ["Hidden"] }],
    },
    {
      label: "Choose Dark",
      description: "Presses a radio item, then reads Appearance.",
      steps: [press("View", "Dark"), { ref: "Appearance", action: "expect", args: ["Dark"] }],
    },
    {
      label: "Close the bar",
      description: "Opens File, then closes whichever menu is open from the bar.",
      steps: [
        { ref: "File", action: "setOpen", args: [true] },
        { ref: "Application", action: "close" },
      ],
    },
    {
      label: "Read the menus",
      description: "Finds every menu on the page.",
      query: { kind: "menu" },
    },
  ],
  notes: [
    "Closed, an agent sees one `menu` per trigger, with `setOpen` and `press`, and a `menubar` that has only `close`: it can't open a menu itself.",
    '`setOpen` on a menu lists its items as `buttons` in the step\'s `open`, and `onOpenChange` then receives `details.source === "agent"`. Opening another menu closes the first one, and the step reports both changes.',
    "`press` with an item's text opens the menu, runs the item and closes it. A submenu is a second `menu`, named by its sub-trigger: press the sub-trigger, then press the item on the submenu, which closes both.",
    "A disabled item is refused with `is disabled now`. An item or a menu that isn't there fails and lists the buttons, or the labels.",
    "A checkbox or radio item toggles with a press and leaves the menu open, with no checked state in `buttons`: read the result somewhere the agent can, like the read-only fields.",
    "`close` on the menubar closes the open menu. Closing when nothing is open reads `ok: true` with `result: false`.",
    "With a disabled bar or a disabled trigger, `setOpen` fails with `didn't take`, and `press` fails with `Buttons: none`: the menu shows no items.",
    "When the app cancels the agent's opening with `details.cancel()`, `setOpen` fails with `didn't take` and the menu stays closed.",
    "`data-agent-confirm` goes on the item that needs a person: a refusal leaves the menu closed and the item unrun.",
  ],
  browserNotes: [
    "In Chrome, the bar is 36 px high with 28 px triggers, 4 px from its top and bottom. ArrowDown on a trigger opens its menu at the first item, and ArrowRight then switches to the next menu with its first item focused.",
    "In right to left the bar's menus run right to left, the menu lines up with its trigger's right edge and the submenu arrow turns around. At 390 px nothing scrolls sideways.",
    "The lab's `Toggle the ruler` example presses the checkbox item and reads `Hidden`, with the View menu still open.",
    "Not checked: the dark theme, a touch screen, and hovering from one trigger to another while a menu is open.",
  ],
  code: menubarCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/menubar/menubar.bench");
    return { default: bench.MenubarBench };
  }),
};

export { menubar };

import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { treeCode } from "@/lab/experiments/tree/tree.code";

const ref = "Project files";
const select = (value: unknown) => ({ ref, action: "setValue", args: [value] });
const expand = (value: string) => ({ ref, action: "expand", args: [value] });

const tree: Experiment = {
  id: "tree",
  name: "Tree",
  confirm: "Changes the tree",
  controls: [
    { key: "multiple", label: 'mode="multiple"', description: "Several files can be selected." },
    {
      key: "checkable",
      label: "checkable",
      description: "Every row has a checkbox, apart from the selection.",
    },
    {
      key: "manual",
      label: 'activation="manual"',
      description: "Keys only move focus. Enter or Space selects.",
    },
    { key: "disabled", label: "disabled", description: "Can't be selected, checked or expanded." },
  ],
  examples: [
    {
      label: "Select layout.tsx",
      description: "Selects a file by its label.",
      steps: [select("layout.tsx")],
    },
    {
      label: "Select by path",
      description: "Selects a file by its value.",
      steps: [select("app/layout.tsx")],
    },
    {
      label: "A file in a closed folder",
      description: "Asks for button.tsx while components is closed. The run ends failed.",
      steps: [select("button.tsx")],
    },
    {
      label: "Open the folder, then select",
      description: "Opens components, then selects button.tsx.",
      steps: [expand("components"), select("button.tsx")],
    },
    {
      label: "An ambiguous name",
      description:
        "Opens settings, then asks for page.tsx, which names two files. The run ends failed.",
      steps: [expand("settings"), select("page.tsx")],
    },
    {
      label: "A disabled file",
      description: "Asks for .env, which is disabled. The run ends failed.",
      steps: [select(".env")],
    },
    {
      label: "Open everything",
      description: "Expands every folder.",
      steps: [{ ref, action: "expandAll" }],
    },
    {
      label: "Close everything",
      description: "Collapses every folder.",
      steps: [{ ref, action: "collapseAll" }],
    },
    {
      label: "Choose two",
      description: "Selects a list of files.",
      settings: { multiple: true },
      steps: [select(["layout.tsx", "package.json"])],
    },
    {
      label: "Check a folder",
      description: "Checks app, and with it everything inside.",
      settings: { checkable: true },
      steps: [{ ref, action: "setChecked", args: [["app"]] }],
    },
    {
      label: "Read the tree",
      description: "Finds it by its label, with the rows that show.",
      query: { within: ref },
    },
    {
      label: "By kind",
      description: "Finds every tree on the page.",
      query: { kind: "tree" },
    },
  ],
  notes: [
    "With default settings, `snapshot()` lists the tree once, under its label, with `setExpanded`, `expand`, `collapse`, `expandAll`, `collapseAll`, `setValue` and `setChecked`. It carries its `value`, its `expanded` folders and `checked` files, and `items` holds only the rows that show.",
    "An agent's `setValue` takes a file's label or its value, and `onValueChange` then receives `details.source === \"agent\"`. It fails for a file that isn't listed and for a disabled one, and the message lists the rows that show.",
    "A file in a closed folder isn't listed, so `setValue` fails for it until the folder is expanded: `expand` first, then `setValue`. A label that names two files, like `page.tsx`, fails with both values and `Use a value`.",
    "`expand`, `collapse`, `expandAll` and `collapseAll` change `expanded`, and `expand` refuses a file. `setExpanded` takes values, labels or one text. It keeps an unknown name as typed: this tree is written as parts, and an item in a closed folder isn't on the page yet.",
    '`setValue` with `null` empties a single tree. With `mode="multiple"` it takes a list of labels, a single label becomes a one-item list, and a list with an unknown label changes nothing.',
    "With `checkable`, `setChecked` takes values, labels or one text. A disabled file fails, and so does `true` or a number, with `takes a list`. An unknown name is kept in `checked`, for the same reason.",
    "There is no `press`, so an agent can't open a file: `onAction` never runs, and Opened file stays as it was. Manual activation changes nothing for an agent.",
    "While it is `disabled`, it offers no action. When the app cancels, `setValue` fails with `didn't take`, and so does `expand`.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    'In Chrome, the lab\'s `Open the folder, then select` example opens components and selects button.tsx in two steps, `A file in a closed folder` fails with `0/1 steps`, and `An ambiguous name` fails with `"page.tsx" names 2 items`.',
    "With the keyboard, ArrowDown moves between the 28 px rows and, with automatic activation, selects the one it reaches; ArrowRight opens a folder. The focused row shows a 3 px ring. File icons line up with folder icons: a file has a 16 px spacer where a folder has its chevron.",
    "In right to left the rows align right and nest toward the left. The chevron of a closed folder points left and that of an open one points down, which needs `rtl:data-expanded:-rotate-90`: the indicator's 90° and the icon's 180° otherwise add up to point up. A name that starts with a dot reads `env.` there, the dot moving to the end.",
    "At 390 px the tree stays 256 px wide and nothing scrolls sideways.",
    "With `checkable`, Space checks the focused row, also after an agent's `setChecked` with `true` has failed.",
    "Not checked: the dark theme, and children loaded from a server.",
  ],
  code: treeCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/tree/tree.bench");
    return { default: bench.TreeBench };
  }),
};

export { tree };

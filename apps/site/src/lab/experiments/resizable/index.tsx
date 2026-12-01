import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { resizableCode } from "@/lab/experiments/resizable/resizable.code";

const ref = "Workspace";
const step = (action: string, value: unknown) => ({ ref, action, args: [value] });
const layout = (value: string) => ({ ref: "Layout", action: "expect", args: [value] });

const resizable: Experiment = {
  id: "resizable",
  name: "Resizable",
  confirm: "Resizes the panels",
  controls: [
    { key: "vertical", label: 'orientation="vertical"', description: "The panels stack." },
    { key: "disabled", label: "disabled", description: "Every handle stops." },
    {
      key: "lockedHandle",
      label: "ResizableHandle disabled",
      description: "The one handle stops.",
    },
    {
      key: "snap",
      label: "snapPoints={[25, 50]}",
      description: "A dragged handle settles near them.",
    },
  ],
  examples: [
    {
      label: "Widen the files",
      description: "Gives the files panel 45 %.",
      steps: [step("setLayout", [45, 55]), layout("45 / 55")],
    },
    {
      label: "Past the maximum",
      description: "Asks for 90 % with a 50 % maximum.",
      steps: [step("setLayout", [90, 10])],
    },
    {
      label: "Collapse and expand",
      description: "Closes the files panel, then opens it.",
      steps: [step("collapse", "files"), layout("0 / 100"), step("expand", "files")],
    },
    {
      label: "Collapse the editor",
      description: "Collapses a panel that can't collapse.",
      steps: [step("collapse", "editor")],
    },
    {
      label: "Sizes that aren't numbers",
      description: "Sends words as the layout.",
      steps: [step("setLayout", ["wide", "narrow"])],
    },
    {
      label: "Disabled handle",
      description: "Asks to move a handle that is disabled.",
      settings: { lockedHandle: true },
      steps: [step("setLayout", [45, 55])],
    },
  ],
  notes: [
    'An agent sees a `resizable` named by its `aria-label`, with its `layout` in percent, its `step`, and `setLayout`, `collapse` and `expand`. The handle isn\'t listed, and there is no `resize`. `setLayout` takes a list or text like `"35,65"`.',
    "`setLayout` past a panel's bounds moves to the nearest layout and then fails, as `took [50,50], not [90,10]: it moves in steps of 1`. Below half a collapsible panel's minimum it collapses.",
    "`setLayout` with sizes that aren't numbers reads ok and gives the panels equal shares, within their bounds. `null` fails with a raw error, and a list of the wrong length fails.",
    "`collapse` and `expand` take a panel's `id` or index. They fail for a panel that can't collapse, for an unknown one, and when the app cancels.",
    "A button in a collapsed panel is listed as disabled.",
    "The open files panel stays at 112 px or more, 56 px high when stacked, so its button is never cut. A `minSize` in percent cuts it in a narrow group.",
    "`expect` reads `null`, so it can't check the layout: read `layout` from the snapshot.",
    "While the `Resizable` is `disabled`, it offers no action. Left alone, ui-sdk lets `setLayout` and `collapse` move a disabled handle (vercel-labs/ui#1657). This `Resizable` cancels that, and the step fails.",
    "Under `data-agent-confirm` on the `Resizable`, the bridge's `allow` receives `step.confirm`. Under `data-agent-secret` the layout reads `[redacted]`, and a layout past the bounds reads ok.",
  ],
  browserNotes: [
    "Dragging the handle toward the files stops at 112 px (29 % of 384 px), with the whole button visible, and dragging past half of that collapses the panel. Home collapses it and an arrow opens it at its minimum, 56 px high when stacked.",
    "With `snapPoints`, a handle dropped at about 48 % settles at 50 %. A disabled handle leaves the tab order and a drag does nothing.",
    "Grabbed again 120 ms after a drop, with pointer events sent by a script, a handle that was still settling follows the pointer: the transition is gone during the second drag, and the layout ends where it was let go.",
    "The examples that were run matched the tests, with and without cancel.",
    "Checked in dark, light, right to left, vertical and at 390 px, where nothing scrolls sideways. A focused handle shows a 3 px ring.",
    "The handle at rest is a 1 px line in the border colour, faint in both themes. With `grip`, a 4 by 24 px bar in `foreground/45` sits in its middle, turns to the text colour on hover and while dragging, and goes away when the handle is disabled. Not checked: touch, a screen reader, saved layouts and nested groups.",
  ],
  code: resizableCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/resizable/resizable.bench");
    return { default: bench.ResizableBench };
  }),
};

export { resizable };

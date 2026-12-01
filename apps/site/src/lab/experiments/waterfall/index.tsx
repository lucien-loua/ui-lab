import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { waterfallCode } from "@/lab/experiments/waterfall/waterfall.code";

const ref = "Build steps";
const step = (action: string, ...args: unknown[]) => ({ ref, action, args });
const selected = (value: string) => ({ ref: "Selected", action: "expect", args: [value] });

const waterfall: Experiment = {
  id: "waterfall",
  name: "Waterfall",
  confirm: "Changes the trace view",
  controls: [
    {
      key: "namesOnly",
      label: "no agentLabel",
      description: "An agent reads each step's name, without its times.",
    },
  ],
  examples: [
    {
      label: "Read the steps",
      description: "Lists every step with its times.",
      query: { within: ref },
    },
    {
      label: "Select a step",
      description: "Selects the slowest step inside build.",
      steps: [step("setValue", "compile"), selected("compile")],
    },
    {
      label: "Open a step",
      description: "Expands compile, then closes build.",
      steps: [step("expand", "compile"), step("collapse", "build")],
    },
    { label: "Open everything", description: "Expands all.", steps: [step("expandAll")] },
    {
      label: "Unknown step",
      description: "Selects a step that doesn't exist.",
      steps: [step("setValue", "lint")],
    },
    {
      label: "Expand an unknown step",
      description: "Sets the expanded steps to one that doesn't exist.",
      steps: [step("setExpanded", ["lint"])],
    },
  ],
  notes: [
    "An agent sees a `waterfall` named by its `aria-label`, with its selected `value`, its `expanded` spans, every span as `items`, and `setValue`, `setExpanded`, `expand`, `collapse`, `expandAll` and `collapseAll`. There is no `press` and no zoom.",
    "Left alone, an item is a span's name alone: no start, no duration, no nesting. This `Waterfall` takes `agentLabel`, the text an agent reads for each span.",
    "Collapsed spans are listed too, and `setValue` can select one. A step on an unknown span fails, and so does `expand` or `collapse` of one with no children.",
    "`setExpanded` takes text as a list of one. Left alone, ui-sdk's also keeps a span with no children (vercel-labs/ui#1654): this `Waterfall` cancels that, and the step fails.",
    "When the app cancels with `details.cancel()`, the step fails.",
    "Under `data-agent-confirm` on the `Waterfall`, the bridge's `allow` receives `step.confirm`. Under `data-agent-secret` the value and expanded spans read `[redacted]`, and the items still show.",
  ],
  browserNotes: [
    "The arrows move between rows, Right expands a span and then moves into its cells, Enter selects, and a press on the chevron expands without selecting. A focused row shows a 1 px inner line.",
    "The axis renders its own ticks: this `WaterfallAxis` places them, where they otherwise sat in a row at its start. Times fit on one line, and the chevrons turn around in right to left.",
    "`format` and `locale` set how the axis reads: without them it read seconds in the browser's language.",
    "The six examples gave the same results as the tests, and two were run with cancel.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: touch, a screen reader, zoom, marks and a long virtualized trace.",
  ],
  code: waterfallCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/waterfall/waterfall.bench");
    return { default: bench.WaterfallBench };
  }),
};

export { waterfall };

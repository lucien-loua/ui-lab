import { lazy } from "react";
import { preferencesCode } from "@/lab/experiments/preferences/preferences.code";
import type { Experiment } from "@/lab/types";

const set = (ref: string, value: unknown) => ({ ref, action: "setValue", args: [value] });
const applied = (value: string) => ({ ref: "Applied", action: "expect", args: [value] });

const preferences: Experiment = {
  id: "preferences",
  name: "Preferences",
  confirm: "Changes the view",
  controls: [
    { key: "save", label: "storage", description: "The choices stay after a reload." },
    { key: "global", label: "global", description: "The attributes go on the page's <html>." },
    {
      key: "shared",
      label: "two wrappers",
      description: "A second list shares the view.",
    },
  ],
  examples: [
    {
      label: "Change both",
      description: "Sets the view and the density, then checks them.",
      settings: { global: false, shared: false },
      steps: [set("View", "Grid"), set("Density", "Compact"), applied("grid, compact")],
    },
    {
      label: "Saved",
      description: "Grid stays after a reload.",
      settings: { save: true },
      steps: [set("View", "Grid")],
    },
    {
      label: "Unknown choice",
      description: "Refused, with the choices.",
      steps: [set("View", "Board")],
    },
    {
      label: "Look for preferences",
      description: "Finds none: an agent only sees the controls.",
      query: { kind: "preferences" },
    },
  ],
  notes: [
    "An agent doesn't see `Preferences`: it isn't listed, takes no action and a name given to it names nothing. It changes a preference through the control that sets it.",
    "The preference's own `onValueChange` still receives `source: \"agent\"` for a change an agent makes through a control, with or without the control's `details` passed to `set`. The rule can live there, once, for every control.",
    "Pass the control's `details` to `set` all the same: without them, a person's press reads as `imperative`.",
    "`set` returns false when the preference refuses. Call `details.cancel()` on the control's change then: the step fails, and nothing changes.",
    '`onValueChange` also runs for a saved value read back (`restore`) and for another tab (`storage-sync`), as `programmatic`: a rule that cancels every change refuses these too, so filter on `details.source === "agent"`.',
    "A history's `undoSource(\"agent\")` puts back the preference and what's saved. Two controls on one preference make one entry.",
    "A saved value that isn't one of `values` reads as the default, and one removed from storage goes back to it. With storage blocked, the choice still applies.",
    "A `global` preference leaves its attribute on `<html>` when its last `Preferences` is removed.",
  ],
  browserNotes: [
    "With `storage` on and Grid saved, the first frame drawn after a reload was already the grid, and no later frame differed. The site's own color scheme, a `global` preference, was dark from that frame too.",
    "The agent's `setValue` on View and Density put `grid` and `compact` on `<html>` with `global` on, saved them, and the reload kept both.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: a screen reader, and a browser that blocks storage.",
  ],
  code: preferencesCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/preferences/preferences.bench");
    return { default: bench.PreferencesBench };
  }),
};

export { preferences };

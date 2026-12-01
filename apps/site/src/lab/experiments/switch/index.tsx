import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { switchCode } from "@/lab/experiments/switch/switch.code";

const working = { disabled: false, readOnly: false, fails: false, slow: false };
const backups = "Automatic backups";

const switchExperiment: Experiment = {
  id: "switch",
  name: "Switch",
  confirm: "Changes automatic backups",
  controls: [
    { key: "fails", label: "save fails", description: "The switch stays as it was." },
    { key: "slow", label: "save takes 2 s", description: "Longer than an agent step waits." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Focusable, but nothing changes." },
  ],
  examples: [
    {
      label: "Turn one on",
      description: "A switch that applies at once.",
      settings: working,
      steps: [{ ref: "Weekly digest", action: "setChecked", args: [true] }],
    },
    {
      label: "Save, then check",
      description: "Turns backups on and checks what the app saved.",
      settings: working,
      steps: [
        { ref: backups, action: "setChecked", args: [true] },
        { ref: "Last save", action: "expect", args: ["Saved on"] },
      ],
    },
    {
      label: "Save fails",
      description: "The step fails and the switch stays off.",
      settings: { ...working, fails: true },
      steps: [{ ref: backups, action: "setChecked", args: [true] }],
    },
    {
      label: "Slow save",
      description: "The step gives up before the save ends.",
      settings: { ...working, slow: true },
      steps: [{ ref: backups, action: "setChecked", args: [true] }],
    },
    { label: "Read the switches", description: "Lists them.", query: { kind: "switch" } },
  ],
  notes: [
    "A switch has `setChecked`, named by its label, and takes only `true` or `false`. A `press` fails with `has nothing to press now`. A disabled or read-only one takes no action.",
    "A `Switch` with `onSave` keeps its state until the save resolves. A save under a second lets the agent's step succeed, and the app's result is in the read-only field named Last save for `expect`.",
    "A failed save leaves the switch as it was, and the step fails with `didn't take`. The error doesn't say why: read the field.",
    "A step waits about a second. A slower save fails the step with `didn't take`, yet it still saves and the switch turns on afterwards: check the field before sending it again.",
    "The ui-sdk docs' Saving on Toggle example lets `imperative` changes through without saving, and an agent's change is one: the step succeeds, the switch turns on and nothing is saved. This `Switch` saves it.",
    "`toggle` also saves, but its step succeeds before the save ends.",
    "`onSave` receives the change's `source`, and `onCheckedChange` keeps it when the saved state shows.",
    "An app that disables the switch while it saves gets the saved state once it enables it again. A saved change the app cancels in `onCheckedChange` is asked for once, and the switch stays as it was.",
    "Put `data-agent-confirm` on the switch whose change needs a person.",
  ],
  browserNotes: [
    "While a save runs, a spinner shows in the thumb, the switch keeps its old side and the pointer shows progress, in light and dark.",
    "Space saves like a click, and the switch keeps focus and its ring while it does.",
    "In right to left the thumb slides the other way by itself. At 390 px nothing scrolls sideways.",
    "With keyboard focus, a line of the page color shows inside the track: a change of 3.15:1 off and 17.93:1 on in light, 4.36:1 and 15.72:1 in dark.",
  ],
  code: switchCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/switch/switch.bench");
    return { default: bench.SwitchBench };
  }),
};

export { switchExperiment };

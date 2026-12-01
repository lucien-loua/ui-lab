import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { avatarCode } from "@/lab/experiments/avatar/avatar.code";

const avatar: Experiment = {
  id: "avatar",
  name: "Avatar",
  confirm: "Opens the profile",
  controls: [
    { key: "broken", label: "image fails", description: "Claude's picture can't be read." },
    {
      key: "unnamed",
      label: "no aria-label",
      description: "The avatar without an image gets no name.",
    },
  ],
  examples: [
    {
      label: "Find a reviewer",
      description: "Looks Claude up by name.",
      query: { text: "Claude" },
    },
    {
      label: "Who else",
      description: "Looks up the ones the group only counts.",
      query: { text: "reviewers" },
    },
    {
      label: "Press an avatar",
      description: "Presses an avatar, which does nothing.",
      steps: [{ ref: "Codex", action: "press" }],
    },
    {
      label: "Open the profile",
      description: "Presses the button that holds an avatar.",
      steps: [
        { ref: "View profile", action: "press" },
        { ref: "Opened", action: "expect", args: ["Profile"] },
      ],
    },
  ],
  notes: [
    "An agent sees an `avatar` named by the image's `alt`, or by an `aria-label` on the `Avatar`, with no action and no value.",
    "It isn't told whether the image loaded: a failed image leaves the avatar listed as before, under the same name.",
    'Without an image, a name hidden in the fallback names nothing: give the `Avatar` a `role="img"` and an `aria-label`.',
    "An avatar that counts others, like `+3`, needs a name that says so. Who they are isn't there to read.",
    "To make one pressable, put it in a `Button` with its own name, and an empty `alt` on the image so the person isn't named twice. That avatar is still listed, without a name.",
    "Under `data-agent-confirm` on that `Button`, the bridge's `allow` receives `step.confirm`.",
  ],
  browserNotes: [
    "A loaded picture replaced the initials, and a failed one left them. The agent found each by the same name either way, and could press only View profile.",
    "In a group overlapping by 8 px the initials were cut: it overlaps by 4 px, and the fallback is in `text-xs`. In right to left `+3` read `3+` until it was isolated in a `bdi`.",
    "Checked in dark, light, right to left and at 390 px, where nothing scrolls sideways. Not checked: a screen reader, a slow image and the fallback's `delay`.",
  ],
  code: avatarCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/avatar/avatar.bench");
    return { default: bench.AvatarBench };
  }),
};

export { avatar };

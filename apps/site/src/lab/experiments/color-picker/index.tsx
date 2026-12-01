import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { colorPickerCode } from "@/lab/experiments/color-picker/color-picker.code";

const set = (value: string) => [{ ref: "Accent color", action: "setValue", args: [value] }];

const colorPicker: Experiment = {
  id: "color-picker",
  name: "Color Picker",
  confirm: "Changes the accent color",
  controls: [
    {
      key: "inline",
      label: "inline",
      description: "Shows the editor in the page, without a popover.",
    },
    { key: "oklch", label: 'space="oklch"', description: "Edits lightness, chroma and hue." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its color and refuses changes." },
  ],
  examples: [
    { label: "Set rebeccapurple", description: "A named CSS color.", steps: set("rebeccapurple") },
    {
      label: "Set an OKLCH color",
      description: "Switches Format to OKLCH, then sets the color.",
      settings: { inline: false },
      steps: [
        { ref: "Accent color > popover", action: "setOpen", args: [true] },
        { ref: "Format", action: "setValue", args: ["OKLCH"] },
        ...set("oklch(0.7 0.15 150)"),
        { ref: "Accent color > popover", action: "setOpen", args: [false] },
      ],
    },
    { label: "Set a preset", description: "The green preset, as hex.", steps: set("#22c55e") },
    {
      label: "Set a translucent color",
      description: "Half-transparent blue.",
      steps: set("rgb(14 165 233 / 50%)"),
    },
    {
      label: "Switch to OKLCH",
      description: "Opens the popover, then changes the format.",
      steps: [
        { ref: "Accent color > popover", action: "setOpen", args: [true] },
        { ref: "Format", action: "setValue", args: ["OKLCH"] },
      ],
    },
    {
      label: 'Set "brand blue"',
      description: "Text that isn't a color.",
      steps: set("brand blue"),
    },
    {
      label: "Read the picker",
      description: "Finds it by its label.",
      query: { text: "Accent color" },
    },
  ],
  notes: [
    "An agent sees one component with `setValue`, named by the field's label. The area, sliders, input and presets aren't listed, and neither are the presets' colors.",
    'Closed, the popover is named by the color it shows, like "blue #0ea5e9", so its name changes with every color. An agent opens it by kind, with `Accent color > popover`. The color itself needs no opening: `setValue` works on the picker.',
    "Format is a Select inside the panel. An agent switches it with `setValue` on Format, and `ColorPickerPanel` rewrites the color in that format through its controller, so the app's `onValueChange` receives it.",
    'Inside the Field, the Format select took the field\'s label too, even with `aria-label` on its trigger, so "Accent color" named two components. A visually hidden `SelectLabel` gives it its own name.',
    'It takes any CSS color, like `"rebeccapurple"` or `"oklch(0.7 0.15 150)"`, and writes it in the current format, like `#663399`. `onValueChange` receives `details.source === "agent"`.',
    "Text that isn't a color fails with `didn't take: it is still \"#0ea5e9\"`, and the color stays.",
    "It takes a translucent color, like `rgb(14 165 233 / 50%)`: the value becomes `#0ea5e980`, and the alpha slider follows. A picker without an alpha slider takes it too, so keep the slider, or check `details.color` in `onValueChange`.",
    'Asking again for the color it already has, written another way, fails: at `#663399`, `"rebeccapurple"` reports `didn\'t take`. The test for this is marked as failing.',
    "Disabled or read-only, it takes no action. A change the app cancels keeps the color, and the step fails.",
    "Under `data-agent-confirm`, the bridge's `allow` receives `step.confirm` for each step.",
  ],
  browserNotes: [
    "On a small touch screen the picker's popover is a bottom sheet, and its format list opens over it as a second sheet with 44 px options. Checked with touch emulation at 390 px.",
    "`ColorPickerPanel` opens in a popover by default; `inline` shows it in the page. Its trigger shows the swatch and the value, inside the group the field's label names.",
    'The area\'s thumb is named "Saturation and brightness", and the arrow keys move it: Left, then Shift+Down, turn #0ea5e9 into #0e93cf.',
    "Every opaque value fits in the value field, in all four formats, like `oklch(0.7005 0.1506 149.91)`. A translucent OKLCH or HSL value, up to 37 characters, scrolls in it.",
    "The hue and alpha thumbs stay inside their tracks, as ui-sdk's own styles do: a thumb moves back by `--color-slider-thumb-position`, which ui-sdk sets from 0% to 100%. The row's gaps and the gap between the two sliders are all 8 px, in right-to-left too.",
    "The eyedropper shows in Chromium, which can pick from the screen. Elsewhere ui-sdk marks it `data-unsupported`, and the panel hides it with `data-unsupported:hidden`.",
  ],
  code: colorPickerCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/color-picker/color-picker.bench");
    return { default: bench.ColorPickerBench };
  }),
};

export { colorPicker };

import type { Settings } from "@/lab/types";
import { initial } from "@/lab/experiments/color-picker/color-picker.bench";

const colorPickerCode = (settings: Settings) => {
  const props = [
    "value={value}",
    settings.inline && "inline",
    settings.oklch && 'space="oklch"',
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    'name="accent"',
    settings.cancel
      ? 'onValueChange={(next, details) => {\n  if (details.source === "agent") return details.cancel();\n  setValue(next);\n}}'
      : "onValueChange={setValue}",
  ].filter((line): line is string => Boolean(line));
  const field = [
    settings.rtl && 'dir="rtl"',
    settings.confirm && 'data-agent-confirm="Changes the accent color"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { ColorPickerPanel } from "@/components/ui/color-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

function AccentColor() {
  const [value, setValue] = useState("${initial}");
  return (
    <Field${field ? ` ${field}` : ""}>
      <FieldLabel>Accent color</FieldLabel>
      <ColorPickerPanel
${props.map((line) => line.replaceAll(/^/gmu, "        ")).join("\n")}
      />
      <FieldDescription>Buttons and links use it.</FieldDescription>
    </Field>
  );
}

export { AccentColor };
`;
};

export { colorPickerCode };

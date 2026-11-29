import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { ColorPickerPanel } from "@/components/ui/color-picker";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";

const initial = "#0ea5e9";

const ColorPickerBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [value, setValue] = useState(initial);
  return (
    <div className="flex w-80 flex-col">
      <Field data-agent-confirm={confirm}>
        <FieldLabel>Accent color</FieldLabel>
        <ColorPickerPanel
          value={value}
          inline={settings.inline}
          space={settings.oklch ? "oklch" : undefined}
          disabled={settings.disabled}
          readOnly={settings.readOnly}
          name="accent"
          onValueChange={(next, details) => {
            if (!onChange(details)) {
              return;
            }
            setValue(next);
          }}
        />
        <FieldDescription>Buttons and links use it.</FieldDescription>
      </Field>
    </div>
  );
};

export { ColorPickerBench, initial };

import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { ColorPickerPanel } from "@/components/ui/color-picker";
import { Field, FieldLabel } from "@/components/ui/field";

import { initial } from "@/lab/experiments/color-picker/color-picker.code";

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
      </Field>
    </div>
  );
};

export { ColorPickerBench };

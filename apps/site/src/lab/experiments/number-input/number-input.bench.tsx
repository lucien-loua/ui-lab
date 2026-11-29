import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

const NumberInputBench = ({ settings, confirm, onChange }: BenchProps) => {
  const bounds = settings.unbounded ? {} : { min: 1, max: 20 };
  return (
    <Field className="w-48" data-agent-confirm={confirm}>
      <FieldLabel>Seats</FieldLabel>
      <NumberInput
        defaultValue={5}
        {...bounds}
        step={settings.step ? 5 : undefined}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        name="seats"
        onValueChange={(_, details) => {
          onChange(details);
        }}
      >
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Decrease" />
          <NumberInputControl />
          <NumberInputIncrement aria-label="Increase" />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescription>
        {settings.unbounded ? "Any number." : "From 1 to 20."}
        {settings.step && " In steps of 5."}
      </FieldDescription>
    </Field>
  );
};

export { NumberInputBench };

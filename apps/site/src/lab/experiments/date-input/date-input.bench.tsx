import { DateInput } from "@/components/ui/date-input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import type { BenchProps } from "@/lab/types";

const weekends = { weekday: [0, 6] };

const DateInputBench = ({ settings, confirm, onChange }: BenchProps) => (
  <Field className="w-64 in-data-sized:w-full">
    <FieldLabel>Check-in</FieldLabel>
    <DateInput
      key={settings.time ? "time" : "date"}
      locale="en-US"
      granularity={settings.time ? "minute" : "day"}
      defaultValue={settings.time ? "2026-06-15T14:30" : "2026-06-15"}
      min={settings.limits ? "2026-01-01" : undefined}
      max={settings.limits ? "2026-12-31" : undefined}
      unavailable={settings.weekends ? weekends : undefined}
      disabled={settings.disabled}
      readOnly={settings.readOnly}
      required={settings.required}
      name="check-in"
      data-agent-confirm={confirm}
      onValueChange={(_, details) => {
        onChange(details);
      }}
    />
    <FieldDescription>Any day in 2026, Monday to Friday.</FieldDescription>
    <FieldError />
  </Field>
);

export { DateInputBench };

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { TimeInput } from "@/components/ui/time-input";
import type { BenchProps } from "@/lab/types";

const TimeInputBench = ({ settings, confirm, onChange }: BenchProps) => (
  <Field className="w-64 in-data-sized:w-full">
    <FieldLabel>Meeting time</FieldLabel>
    <TimeInput
      key={settings.seconds ? "seconds" : "minutes"}
      locale="en-US"
      hourCycle={settings.clock24 ? 24 : 12}
      granularity={settings.seconds ? "second" : "minute"}
      defaultValue={settings.seconds ? "09:30:15" : "09:30"}
      min={settings.limits ? "09:00" : undefined}
      max={settings.limits ? "17:30" : undefined}
      disabled={settings.disabled}
      readOnly={settings.readOnly}
      required={settings.required}
      name="meeting"
      data-agent-confirm={confirm}
      onValueChange={(_, details) => {
        onChange(details);
      }}
    />
    <FieldDescription>Between 9:00 and 17:30.</FieldDescription>
    <FieldError />
  </Field>
);

export { TimeInputBench };

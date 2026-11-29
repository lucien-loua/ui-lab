import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";

const channels = [
  { value: "email", label: "Email" },
  { value: "push", label: "Push" },
  { value: "sms", label: "SMS" },
];

const all = channels.map((channel) => channel.value);

const Option = ({ label, ...props }: React.ComponentProps<typeof Checkbox> & { label: string }) => (
  <Field className="min-h-6 flex-row items-center">
    <Checkbox {...props}>
      <CheckboxIndicator />
    </Checkbox>
    <FieldLabel className="font-normal">{label}</FieldLabel>
  </Field>
);

const CheckboxBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [value, setValue] = useState(["email"]);

  return (
    <CheckboxGroup
      aria-label="Notification channels"
      className="w-64"
      value={value}
      allValues={all}
      readOnly={settings.readOnly}
      data-agent-confirm={confirm}
      onValueChange={(next, details) => {
        if (onChange(details)) {
          setValue(next);
        }
      }}
    >
      <Option parent label="All channels" />
      <div className="flex flex-col gap-2 ps-6">
        {channels.map((channel) => (
          <Option
            key={channel.value}
            value={channel.value}
            label={channel.label}
            disabled={channel.value === "sms" && settings.disabled}
          />
        ))}
      </div>
    </CheckboxGroup>
  );
};

export { CheckboxBench };

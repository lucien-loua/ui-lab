import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Radio, RadioGroup, RadioIndicator } from "@/components/ui/radio";

const periods = [
  { value: "monthly", label: "Monthly", description: "Cancel at any time." },
  { value: "yearly", label: "Yearly", description: "Two months free." },
  { value: "lifetime", label: "Lifetime", description: "Pay once." },
];

function RadioBench({ settings, confirm, onChange }: BenchProps) {
  return (
    <Field className="w-72">
      <FieldLabel>Billing period</FieldLabel>
      <RadioGroup
        className="gap-4 pt-1"
        name="period"
        defaultValue="monthly"
        readOnly={settings.readOnly}
        disabled={settings.groupDisabled}
        data-agent-confirm={confirm}
        onValueChange={(_, details) => {
          onChange(details);
        }}
      >
        {periods.map((period) => (
          <Field
            key={period.value}
            className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1"
          >
            <Radio value={period.value} disabled={period.value === "lifetime" && settings.disabled}>
              <RadioIndicator />
            </Radio>
            <FieldLabel>{period.label}</FieldLabel>
            <FieldDescription className="col-start-2">{period.description}</FieldDescription>
          </Field>
        ))}
      </RadioGroup>
    </Field>
  );
}

export { RadioBench, periods };

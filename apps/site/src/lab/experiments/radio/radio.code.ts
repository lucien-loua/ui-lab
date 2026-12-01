import type { Settings } from "@/lab/types";

const periods = [
  { value: "monthly", label: "Monthly", description: "Cancel at any time." },
  { value: "yearly", label: "Yearly", description: "Two months free." },
  { value: "lifetime", label: "Lifetime", description: "Pay once." },
];

const radioCode = (settings: Settings) => {
  const group = [
    'className="gap-4 pt-1"',
    'name="period"',
    'defaultValue="monthly"',
    settings.readOnly && "readOnly",
    settings.groupDisabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the billing period"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);
  const options = periods
    .map(
      ({ value, label, description }) =>
        `        <Field className={row}>
          <Radio value="${value}"${value === "lifetime" && settings.disabled ? " disabled" : ""}>
            <RadioIndicator />
          </Radio>
          <FieldLabel>${label}</FieldLabel>
          <FieldDescription className="col-start-2">${description}</FieldDescription>
        </Field>`,
    )
    .join("\n");

  return `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Radio, RadioGroup, RadioIndicator } from "@/components/ui/radio";

const row = "grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1";

function BillingPeriod() {
  return (
    <Field className="w-72"${settings.rtl ? ' dir="rtl"' : ""}>
      <FieldLabel>Billing period</FieldLabel>
      <RadioGroup
${group.map((line) => `        ${line}`).join("\n")}
      >
${options}
      </RadioGroup>
    </Field>
  );
}

export { BillingPeriod };
`;
};

export { radioCode, periods };

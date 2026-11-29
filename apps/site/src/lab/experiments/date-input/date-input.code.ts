import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const dateInputCode = (settings: Settings) => {
  const root = [
    'locale="en-US"',
    settings.time && 'granularity="minute"',
    settings.time ? 'defaultValue="2026-06-15T14:30"' : 'defaultValue="2026-06-15"',
    settings.limits && 'min="2026-01-01"',
    settings.limits && 'max="2026-12-31"',
    settings.weekends && "unavailable={{ weekday: [0, 6] }}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="check-in"',
    settings.confirm && 'data-agent-confirm="Changes the check-in date"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const field = ['className="w-64"', settings.rtl && 'dir="rtl"'].filter(Boolean).join(" ");

  return `import { DateInput } from "@/components/ui/date-input";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

function CheckIn() {
  return (
    <Field ${field}>
      <FieldLabel>Check-in</FieldLabel>
      <DateInput
${indent(root.join("\n"), 8)}
      />
      <FieldDescription>Any day in 2026, Monday to Friday.</FieldDescription>
      <FieldError />
    </Field>
  );
}

export { CheckIn };
`;
};

export { dateInputCode };

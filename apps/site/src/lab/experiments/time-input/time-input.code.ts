import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const timeInputCode = (settings: Settings) => {
  const root = [
    'locale="en-US"',
    `hourCycle={${settings.clock24 ? 24 : 12}}`,
    settings.seconds && 'granularity="second"',
    settings.seconds ? 'defaultValue="09:30:15"' : 'defaultValue="09:30"',
    settings.limits && 'min="09:00"',
    settings.limits && 'max="17:30"',
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="meeting"',
    settings.confirm && 'data-agent-confirm="Changes the meeting time"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const field = ['className="w-64"', settings.rtl && 'dir="rtl"'].filter(Boolean).join(" ");

  return `import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { TimeInput } from "@/components/ui/time-input";

function MeetingTime() {
  return (
    <Field ${field}>
      <FieldLabel>Meeting time</FieldLabel>
      <TimeInput
${indent(root.join("\n"), 8)}
      />
      <FieldDescription>Between 9:00 and 17:30.</FieldDescription>
      <FieldError />
    </Field>
  );
}

export { MeetingTime };
`;
};

export { timeInputCode };

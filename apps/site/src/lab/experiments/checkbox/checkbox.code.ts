import type { Settings } from "@/lab/types";

const checkboxCode = (settings: Settings) => {
  const root = [
    'aria-label="Notification channels"',
    'className="w-64"',
    "value={value}",
    'allValues={["email", "push", "sms"]}',
    settings.readOnly && "readOnly",
    settings.rtl && 'dir="rtl"',
    settings.confirm && 'data-agent-confirm="Changes the notification channels"',
    ...(settings.cancel
      ? [
          "onValueChange={(next, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "  else setValue(next);",
          "}}",
        ]
      : ["onValueChange={(next) => setValue(next)}"]),
  ].filter(Boolean);

  return `import { useState } from "react";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";

function Option({ label, ...props }: React.ComponentProps<typeof Checkbox> & { label: string }) {
  return (
    <Field className="min-h-6 flex-row items-center">
      <Checkbox {...props}>
        <CheckboxIndicator />
      </Checkbox>
      <FieldLabel className="font-normal">{label}</FieldLabel>
    </Field>
  );
}

function NotificationChannels() {
  const [value, setValue] = useState(["email"]);

  return (
    <CheckboxGroup
${root.map((line) => `      ${line}`).join("\n")}
    >
      <Option parent label="All channels" />
      <div className="flex flex-col gap-2 ps-6">
        <Option value="email" label="Email" />
        <Option value="push" label="Push" />
        <Option value="sms" label="SMS"${settings.disabled ? " disabled" : ""} />
      </div>
    </CheckboxGroup>
  );
}

export { NotificationChannels };
`;
};

export { checkboxCode };

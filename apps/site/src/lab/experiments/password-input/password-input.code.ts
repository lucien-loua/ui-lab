import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const passwordInputCode = (settings: Settings) => {
  const root = [
    'autoComplete="new-password"',
    settings.shown && "defaultVisible",
    settings.readOnly && "readOnly",
    settings.required && "required",
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const field = [
    'name="password"',
    settings.disabled && "disabled",
    'className="w-72"',
    settings.rtl && 'dir="rtl"',
  ]
    .filter(Boolean)
    .join(" ");

  return `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

function NewPassword() {
  return (
    <Field ${field}>
      <FieldLabel>Password</FieldLabel>
      <PasswordInput
${indent(root.join("\n"), 8)}
      >
        <PasswordInputControl${settings.confirm ? '\n          data-agent-confirm="Changes the password"\n        ' : " "}/>
        <PasswordInputToggle aria-label="Show password" />
      </PasswordInput>
      <FieldDescription>Use at least 8 characters.</FieldDescription>
    </Field>
  );
}

export { NewPassword };
`;
};

export { passwordInputCode };

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";
import type { BenchProps } from "@/lab/types";

const PasswordInputBench = ({ settings, confirm, onChange }: BenchProps) => (
  <Field name="password" className="w-72" disabled={settings.disabled}>
    <FieldLabel>Password</FieldLabel>
    <PasswordInput
      key={settings.shown ? "shown" : "hidden"}
      autoComplete="new-password"
      defaultVisible={settings.shown}
      readOnly={settings.readOnly}
      required={settings.required}
      onValueChange={(_, details) => {
        onChange(details);
      }}
      onVisibleChange={(_, details) => {
        onChange(details);
      }}
    >
      <PasswordInputControl data-agent-confirm={confirm} />
      <PasswordInputToggle aria-label="Show password" />
    </PasswordInput>
    <FieldDescription>Use at least 8 characters.</FieldDescription>
  </Field>
);

export { PasswordInputBench };

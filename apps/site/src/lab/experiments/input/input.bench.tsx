import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input, InputClear, InputGroup } from "@/components/ui/input";

function InputBench({ settings, confirm, onChange }: BenchProps) {
  return (
    <Field
      name="website"
      className="w-72"
      disabled={settings.disabled}
      invalid={settings.invalid ? true : undefined}
    >
      <FieldLabel>Website</FieldLabel>
      <InputGroup dir="ltr">
        <span aria-hidden="true">https://</span>
        <Input
          type="text"
          inputMode="url"
          autoComplete="url"
          placeholder="example.com"
          defaultValue="hollisgrant.com"
          readOnly={settings.readOnly}
          data-agent-confirm={confirm}
          onValueChange={(_, details) => {
            onChange(details);
          }}
        />
        <InputClear aria-label="Clear" />
      </InputGroup>
      <FieldDescription>Shown on your public profile.</FieldDescription>
      {settings.invalid && <FieldError match>That website is already taken.</FieldError>}
    </Field>
  );
}

export { InputBench };

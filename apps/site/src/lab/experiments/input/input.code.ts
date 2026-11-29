import type { Settings } from "@/lab/types";

const inputCode = (settings: Settings) => {
  const field = [
    'name="website"',
    'className="w-72"',
    settings.disabled && "disabled",
    settings.invalid && "invalid",
  ].filter(Boolean);
  const input = [
    'type="text"',
    'inputMode="url"',
    'autoComplete="url"',
    'placeholder="example.com"',
    'defaultValue="hollisgrant.com"',
    settings.readOnly && "readOnly",
    settings.confirm && 'data-agent-confirm="Changes the website"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);

  const error = settings.invalid
    ? "\n      <FieldError match>That website is already taken.</FieldError>"
    : "";
  const imports = settings.invalid ? "FieldError, FieldLabel" : "FieldLabel";

  return `import { Field, FieldDescription, ${imports} } from "@/components/ui/field";
import { Input, InputClear, InputGroup } from "@/components/ui/input";

function WebsiteField() {
  return (
    <Field ${field.join(" ")}>
      <FieldLabel>Website</FieldLabel>
      <InputGroup dir="ltr">
        <span aria-hidden="true">https://</span>
        <Input
${input.map((line) => `          ${line}`).join("\n")}
        />
        <InputClear aria-label="Clear" />
      </InputGroup>
      <FieldDescription>Shown on your public profile.</FieldDescription>${error}
    </Field>
  );
}

export { WebsiteField };
`;
};

export { inputCode };

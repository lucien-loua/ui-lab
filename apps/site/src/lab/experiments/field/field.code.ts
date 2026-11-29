import type { Settings } from "@/lab/types";

const errors = (settings: Settings) => {
  if (settings.invalid) {
    return ["<FieldError match>This email is already taken.</FieldError>"];
  }
  if (settings.native) {
    return ["<FieldError />"];
  }
  return [
    '<FieldError match="valueMissing">Enter your email address.</FieldError>',
    '<FieldError match="typeMismatch">',
    "  Enter an email address like ada@example.com.",
    "</FieldError>",
  ];
};

const fieldCode = (settings: Settings) => {
  const field = [
    'name="email"',
    settings.disabled && "disabled",
    settings.invalid && "invalid",
    settings.confirm && 'data-agent-confirm="Changes the email"',
    settings.secret && "data-agent-secret",
  ].filter(Boolean);
  const input = [
    'type="email"',
    settings.required && "required",
    'placeholder="ada@example.com"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);
  const form = [
    'className="flex w-64 flex-col gap-4"',
    settings.rtl && 'dir="rtl"',
    "onSubmit={(event) => {",
    "  event.preventDefault();",
    '  console.log(new FormData(event.currentTarget).get("email"));',
    "}}",
  ].filter(Boolean);

  const body = `<form
${form.map((line) => `  ${line}`).join("\n")}
>
  <Field ${field.join(" ")}>
    <FieldLabel>Email</FieldLabel>
    <Input
${input.map((line) => `      ${line}`).join("\n")}
    />
    <FieldDescription>We'll send you a confirmation link.</FieldDescription>
${errors(settings)
  .map((line) => `    ${line}`)
  .join("\n")}
  </Field>
  <Button type="submit">Subscribe</Button>
</form>`;

  return `import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function SubscribeForm() {
  return (
${body.replaceAll(/^/gmu, "    ")}
  );
}

export { SubscribeForm };
`;
};

export { fieldCode };

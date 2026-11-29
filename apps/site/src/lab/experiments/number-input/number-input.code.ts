import type { Settings } from "@/lab/types";

const numberInputCode = (settings: Settings) => {
  const root = [
    "defaultValue={5}",
    !settings.unbounded && "min={1}",
    !settings.unbounded && "max={20}",
    settings.step && "step={5}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    'name="seats"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);
  const field = [
    'className="w-48"',
    settings.rtl && 'dir="rtl"',
    settings.confirm && 'data-agent-confirm="Changes the seats"',
    settings.secret && "data-agent-secret",
  ].filter(Boolean);
  const description = [
    settings.unbounded ? "Any number." : "From 1 to 20.",
    settings.step && "In steps of 5.",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

function SeatsInput() {
  return (
    <Field ${field.join(" ")}>
      <FieldLabel>Seats</FieldLabel>
      <NumberInput
${root.map((line) => `        ${line}`).join("\n")}
      >
        <NumberInputGroup>
          <NumberInputDecrement aria-label="Decrease" />
          <NumberInputControl />
          <NumberInputIncrement aria-label="Increase" />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescription>${description}</FieldDescription>
    </Field>
  );
}

export { SeatsInput };
`;
};

export { numberInputCode };

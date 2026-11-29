import type { Settings } from "@/lab/types";

const otpInputCode = (settings: Settings) => {
  const field = [
    "w-fit",
    settings.invalid && "invalid",
    settings.rtl && 'dir="rtl"',
    settings.confirm && 'data-agent-confirm="Changes the code"',
    settings.secret && "data-agent-secret",
  ];
  const root = [
    "maxLength={6}",
    settings.letters && 'pattern="alphanumeric"',
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    'name="code"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);
  const attributes = field
    .filter(Boolean)
    .map((item) => (item === "w-fit" ? 'className="w-fit"' : item))
    .join(" ");

  return `import { MinusIcon } from "@phosphor-icons/react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";

function VerificationCode() {
  return (
    <Field ${attributes}>
      <FieldLabel>Verification code</FieldLabel>
      <OTPInput
${root.map((line) => `        ${line}`).join("\n")}
      >
        <OTPInputGroup>
          {[0, 1, 2].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
        <OTPInputSeparator>
          <MinusIcon aria-hidden />
        </OTPInputSeparator>
        <OTPInputGroup>
          {[3, 4, 5].map((index) => (
            <OTPInputSlot key={index} index={index} />
          ))}
        </OTPInputGroup>
      </OTPInput>
      <FieldDescription>Six characters.</FieldDescription>${settings.invalid ? "\n      <FieldError match>That code has expired.</FieldError>" : ""}
    </Field>
  );
}

export { VerificationCode };
`;
};

export { otpInputCode };

import { MinusIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import {
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "@/components/ui/otp-input";

const OtpInputBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [complete, setComplete] = useState(false);
  return (
    <Field
      className="w-fit"
      data-agent-confirm={confirm}
      invalid={settings.invalid ? true : undefined}
    >
      <FieldLabel>Verification code</FieldLabel>
      <OTPInput
        maxLength={6}
        pattern={settings.letters ? "alphanumeric" : "digits"}
        disabled={settings.disabled}
        readOnly={settings.readOnly}
        name="code"
        onValueChange={(value, details) => {
          if (!onChange(details)) {
            return;
          }
          setComplete(value.length === 6);
        }}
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
      <FieldDescription>{complete ? "Code complete." : "Six characters."}</FieldDescription>
      {settings.invalid && <FieldError match>That code has expired.</FieldError>}
    </Field>
  );
};

export { OtpInputBench };

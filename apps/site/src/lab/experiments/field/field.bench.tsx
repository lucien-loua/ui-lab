import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Result } from "@/lab/experiments/result";

const Errors = ({ settings }: Pick<BenchProps, "settings">) => {
  if (settings.invalid) {
    return <FieldError match>This email is already taken.</FieldError>;
  }
  if (settings.native) {
    return <FieldError />;
  }
  return (
    <>
      <FieldError match="valueMissing">Enter your email address.</FieldError>
      <FieldError match="typeMismatch">Enter an email address like ada@example.com.</FieldError>
    </>
  );
};

const FieldBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [sent, setSent] = useState<string | null>(null);
  return (
    <form
      className="flex w-64 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const email = new FormData(event.currentTarget).get("email");
        setSent(typeof email === "string" ? email : "");
      }}
    >
      <Field
        name="email"
        data-agent-confirm={confirm}
        disabled={settings.disabled}
        invalid={settings.invalid ? true : undefined}
      >
        <FieldLabel>Email</FieldLabel>
        <Input
          type="email"
          required={settings.required}
          placeholder="ada@example.com"
          onValueChange={(_, details) => {
            onChange(details);
          }}
        />
        <FieldDescription>We&apos;ll send you a confirmation link.</FieldDescription>
        <Errors settings={settings} />
      </Field>
      <Button type="submit">Subscribe</Button>
      {sent !== null && <Result label="Subscribed" value={sent || "nothing"} />}
    </form>
  );
};

export { FieldBench };

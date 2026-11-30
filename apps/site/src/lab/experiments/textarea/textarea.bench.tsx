import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/experiments/result";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const limit = 160;

const TextareaBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("Nothing yet");

  return (
    <form
      className="flex w-80 flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(message.replaceAll("\n", " "));
        setMessage("");
      }}
    >
      <Field name="feedback" disabled={settings.disabled}>
        <FieldLabel>Feedback</FieldLabel>
        <Textarea
          value={message}
          required
          readOnly={settings.readOnly}
          maxLength={limit}
          submitShortcut="mod+enter"
          data-agent-confirm={confirm}
          onValueChange={(value, details) => {
            if (onChange(details)) {
              setMessage(value);
            }
          }}
        />
        <FieldDescription>
          {message.length} of {limit} characters.
        </FieldDescription>
        <FieldError match="valueMissing">Write your feedback.</FieldError>
      </Field>
      <Button type="submit" disabled={settings.disabled || settings.readOnly}>
        Send
      </Button>
      <Result label="Last sent" value={sent} />
    </form>
  );
};

export { TextareaBench, limit };

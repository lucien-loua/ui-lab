import type { Settings } from "@/lab/types";

const textareaCode = (settings: Settings) => {
  const area = [
    "value={message}",
    "required",
    settings.readOnly && "readOnly",
    "maxLength={160}",
    'submitShortcut="mod+enter"',
    settings.confirm && 'data-agent-confirm="Changes the feedback"',
  ].filter(Boolean);
  const change = settings.cancel
    ? `onValueChange={(value, details) => {
            if (details.source === "agent") details.cancel();
            else setMessage(value);
          }}`
    : "onValueChange={(value) => setMessage(value)}";

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

function FeedbackForm() {
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState("Nothing yet");

  return (
    <form
      className="flex w-80 flex-col gap-4"${settings.rtl ? '\n      dir="rtl"' : ""}
      onSubmit={(event) => {
        event.preventDefault();
        setSent(message.replaceAll("\n", " "));
        setMessage("");
      }}
    >
      <Field name="feedback"${settings.disabled ? " disabled" : ""}>
        <FieldLabel>Feedback</FieldLabel>
        <Textarea
${area.map((line) => `          ${String(line)}`).join("\n")}
          ${change}
        />
        <FieldDescription>{message.length} of 160 characters.</FieldDescription>
        <FieldError match="valueMissing">Write your feedback.</FieldError>
      </Field>
      <Button type="submit"${settings.disabled || settings.readOnly ? " disabled" : ""}>
        Send
      </Button>
      <Field className="gap-0.5">
        <FieldLabel className="font-normal text-muted-foreground">Last sent</FieldLabel>
        <Input readOnly value={sent} className="h-6 bg-transparent px-0 text-sm font-medium" />
      </Field>
    </form>
  );
}

export { FeedbackForm };
`;
};

export { textareaCode };

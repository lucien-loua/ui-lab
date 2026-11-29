import type { Settings } from "@/lab/types";

const popoverCode = (settings: Settings) => {
  const root = [
    "open={open}",
    settings.locked && "dismissible={false}",
    "onOpenChange={(next, details) => {",
    ...(settings.cancel ? ['  if (details.source === "agent") return details.cancel();'] : []),
    '  if (next) setDraft("");',
    "  setOpen(next);",
    "}}",
  ].filter(Boolean);
  const mark = settings.confirm ? ' data-agent-confirm="Changes the reminder"' : "";
  const off = settings.disabled ? " disabled" : "";
  const wrapper = [
    'className="flex w-72 flex-col items-start gap-6"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { BellIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

function Reminder() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Nothing yet");
  const [draft, setDraft] = useState("");

  return (
    <div ${wrapper}>
      <Popover
${root.map((line) => `        ${line}`).join("\n")}
      >
        <PopoverTrigger${off}${mark}>
          <BellIcon aria-hidden />
          Reminder
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Reminder</PopoverTitle>
          <PopoverDescription>Shown to you tomorrow morning.</PopoverDescription>
          <form
            className="flex flex-col gap-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              setSaved(draft);
              setOpen(false);
            }}
          >
            <Field>
              <FieldLabel>Note</FieldLabel>
              <Input required value={draft} onValueChange={(value) => setDraft(value)} />
              <FieldError match="valueMissing">Write a note first.</FieldError>
            </Field>
            <div className="flex justify-end gap-2"${mark}>
              <PopoverClose>Cancel</PopoverClose>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
      <Field>
        <FieldLabel>Last saved</FieldLabel>
        <Input readOnly value={saved} />
      </Field>
    </div>
  );
}

export { Reminder };
`;
};

export { popoverCode };

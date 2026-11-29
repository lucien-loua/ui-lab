import { BellIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/result";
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

const PopoverBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState("Nothing yet");
  const [draft, setDraft] = useState("");

  return (
    // A sheet covers the window from its own viewport, which the lab's panels would paint over.
    <div className="flex w-72 flex-col items-start gap-6 **:data-[slot=popover-viewport]:z-50">
      <Popover
        open={open}
        dismissible={!settings.locked}
        onOpenChange={(next, details) => {
          if (!onChange(details)) {
            return;
          }
          if (next) {
            setDraft("");
          }
          setOpen(next);
        }}
      >
        <PopoverTrigger disabled={settings.disabled} data-agent-confirm={confirm}>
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
              <Input
                required
                value={draft}
                onValueChange={(value) => {
                  setDraft(value);
                }}
              />
              <FieldError match="valueMissing">Write a note first.</FieldError>
            </Field>
            <div className="flex justify-end gap-2" data-agent-confirm={confirm}>
              <PopoverClose>Cancel</PopoverClose>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </PopoverContent>
      </Popover>
      <Result label="Last saved" value={saved} />
    </div>
  );
};

export { PopoverBench };

import type { Settings } from "@/lab/types";

const dialogCode = (settings: Settings) => {
  let modal: string | null = null;
  if (settings.nonModal) {
    modal = "false";
  } else if (settings.trapFocus) {
    modal = '"trap-focus"';
  }
  const root = [
    "open={open}",
    modal !== null && `modal={${modal}}`,
    settings.locked && "dismissible={false}",
    "onOpenChange={(next, details) => {",
    ...(settings.cancel ? ['  if (details.source === "agent") return details.cancel();'] : []),
    "  if (next) setDraft(name);",
    '  else if (details.returnValue === "save") setName(draft);',
    "  setOpen(next);",
    "}}",
  ].filter(Boolean);
  const mark = settings.confirm ? ' data-agent-confirm="Opens or closes the dialog"' : "";
  const wrapper = [
    'className="flex items-center justify-between gap-4"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

function EditProfile() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ada Lovelace");
  const [draft, setDraft] = useState(name);
  return (
    <div ${wrapper}>
      <Field>
        <FieldLabel>Current name</FieldLabel>
        <Input readOnly value={name} />
      </Field>
      <Dialog
${root.map((line) => `        ${line}`).join("\n")}
      >
        <DialogTrigger${mark}>Edit profile</DialogTrigger>${modal === null ? "\n        <DialogBackdrop />" : ""}
        <DialogContent>
          <DialogHeader className="pe-8">
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Change how your name appears to your team.</DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Display name</FieldLabel>
            <Input value={draft} onValueChange={(value) => setDraft(value)} />
          </Field>
          <DialogFooter${mark}>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <DialogClose render={<Button />} value="save">
              Save
            </DialogClose>
          </DialogFooter>
          <DialogClose
            aria-label="Close"
            render={<Button variant="ghost" size="icon-sm" className="absolute inset-e-3 top-3" />}
          >
            <XIcon aria-hidden />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { EditProfile };
`;
};

export { dialogCode };

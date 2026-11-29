import { XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { labChrome } from "@/lab/chrome";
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

function DialogBench({ settings, confirm, onChange }: BenchProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ada Lovelace");
  const [draft, setDraft] = useState(name);
  const modal = settings.nonModal ? false : settings.trapFocus ? "trap-focus" : true;
  return (
    <div className="flex w-72 flex-col gap-6">
      <Field>
        <FieldLabel>Team</FieldLabel>
        <Input defaultValue="Analytical Engine" />
      </Field>
      <div className="flex items-center justify-between gap-4">
        <p className="flex flex-col text-sm">
          <span className="text-muted-foreground">Display name</span>
          <span className="font-medium">{name}</span>
        </p>
        <Dialog
          open={open}
          modal={modal}
          dismissible={!settings.locked}
          persistentElements={labChrome}
          onOpenChange={(next, details) => {
            if (!onChange(details)) return;
            if (next) setDraft(name);
            else if (details.returnValue === "save") setName(draft);
            setOpen(next);
          }}
        >
          <DialogTrigger data-agent-confirm={confirm}>Edit profile</DialogTrigger>
          {/* The lab and the home page position the frame around a bench, to keep it there. */}
          {modal === true && <DialogBackdrop className="absolute" />}
          <DialogContent inline className="absolute">
            <DialogHeader className="pe-8">
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>Change how your name appears to your team.</DialogDescription>
            </DialogHeader>
            <Field>
              <FieldLabel>Display name</FieldLabel>
              <Input value={draft} onValueChange={(value) => setDraft(value)} />
            </Field>
            <DialogFooter data-agent-confirm={confirm}>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />} value="save">
                Save
              </DialogClose>
            </DialogFooter>
            <DialogClose
              aria-label="Close"
              render={<Button variant="ghost" size="icon-sm" className="absolute end-3 top-3" />}
            >
              <XIcon aria-hidden />
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

export { DialogBench };

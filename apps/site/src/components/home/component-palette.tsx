import { CheckIcon } from "@phosphor-icons/react";
import { useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogBackdrop,
  DialogContent,
  DialogShortcut,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { experiments } from "@/lab/experiments";
import type { Experiment } from "@/lab/types";

function ComponentPalette({
  experiment,
  onPick,
}: {
  experiment: Experiment;
  onPick: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger shortcut="mod+k">
        <span className="text-muted-foreground max-sm:sr-only">Component:</span>
        {experiment.name}
        <DialogShortcut className="ps-2 max-sm:hidden" />
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="gap-0 p-1">
        <DialogTitle className="sr-only">Switch component</DialogTitle>
        <Command
          autoHighlight
          className="shadow-none ring-0"
          onAction={(id) => {
            onPick(id);
            setOpen(false);
          }}
        >
          <CommandInput aria-label="Search components" placeholder="Search a component" />
          <CommandEmpty>No experiment by that name.</CommandEmpty>
          <CommandList>
            {experiments.map((item) => (
              <CommandItem key={item.id} value={item.id}>
                {item.name}
                {item.id === experiment.id && (
                  <>
                    <CheckIcon aria-hidden className="ms-auto" />
                    <span className="sr-only">(shown now)</span>
                  </>
                )}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export { ComponentPalette };

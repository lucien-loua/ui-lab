import { CheckIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";
import { formatShortcut } from "@ui-sdk/react/shortcuts";
import { useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemText,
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

const keywords: Record<string, string[]> = {
  select: ["dropdown", "picker", "listbox", "option"],
  combobox: ["autocomplete", "search", "typeahead", "multiselect"],
  field: ["form", "input", "validation", "error", "label"],
  tabs: ["panels", "tablist", "navigation"],
  "number-input": ["stepper", "spinner", "quantity", "counter"],
  "otp-input": ["code", "pin", "verification", "2fa"],
  dialog: ["modal", "popup", "overlay"],
  drawer: ["sheet", "panel", "slide", "bottom sheet"],
  "color-picker": ["color", "colour", "hex", "swatch", "accent"],
};

const shortcut = "mod+k";

const hints = [
  ["↑↓", "Move"],
  ["↵", "Open"],
  ["Esc", "Close"],
];

const inOrder = (text: string, query: string) => {
  let at = 0;
  for (const letter of query) {
    at = text.indexOf(letter, at) + 1;
    if (!at) {
      return false;
    }
  }
  return true;
};

const score = (item: { label: string; keywords?: string[] }, query: string) => {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return 1;
  }
  const label = item.label.toLowerCase();
  if (label.startsWith(needle)) {
    return 4;
  }
  if (label.includes(needle)) {
    return 3;
  }
  if (item.keywords?.some((word) => word.toLowerCase().startsWith(needle)) === true) {
    return 2;
  }
  return inOrder(label, needle) ? 1 : 0;
};

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

const ComponentPalette = ({
  experiment,
  onPick,
}: {
  experiment: Experiment | null;
  onPick: (id: string) => void | Promise<void>;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger shortcut={shortcut}>
        {experiment === null ? (
          "Choose a component"
        ) : (
          <>
            <span className="text-muted-foreground max-sm:sr-only">Component:</span>
            {experiment.name}
          </>
        )}
        <DialogShortcut className="ps-2 max-sm:hidden">
          <span className="in-data-apple:hidden">{formatShortcut(shortcut, false)}</span>
          <span className="not-in-data-apple:hidden">{formatShortcut(shortcut, true)}</span>
        </DialogShortcut>
      </DialogTrigger>
      <DialogBackdrop />
      <DialogContent
        data-agent-hidden
        className="grid-rows-[minmax(0,1fr)] gap-0 overflow-hidden p-1"
      >
        <DialogTitle className="sr-only">Switch component</DialogTitle>
        <Command
          autoHighlight
          filter={score}
          className="min-h-0 shadow-none ring-0"
          onAction={async (id) => {
            setOpen(false);
            if (id !== experiment?.id) {
              await onPick(id);
            }
          }}
        >
          <div className="relative shrink-0">
            <MagnifyingGlassIcon
              aria-hidden
              className="pointer-events-none absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-foreground/60"
            />
            <CommandInput
              aria-label="Search components"
              placeholder="Search a component"
              className="ps-8"
            />
          </div>
          <CommandEmpty>No component matches. Try “modal”, “code” or “color”.</CommandEmpty>
          <CommandList className="my-1 pb-1 min-h-0 max-h-80 flex-1 scrollbar-none scroll-fade-y">
            {experiments.map((item) => (
              <CommandItem key={item.id} value={item.id} keywords={keywords[item.id]}>
                <CommandItemText className="[&_mark]:bg-transparent [&_mark]:text-foreground [&_mark]:underline [&_mark]:underline-offset-4">
                  {item.name}
                </CommandItemText>
                <span className="ms-auto ps-4 text-xs text-foreground/60 max-sm:hidden">
                  {count(item.controls.length, "setting")} ·{" "}
                  {count(item.examples.length, "example")}
                </span>
                {item.id === experiment?.id ? (
                  <>
                    <CheckIcon aria-hidden className="max-sm:ms-auto" />
                    <span className="sr-only">(shown now)</span>
                  </>
                ) : (
                  <span aria-hidden className="size-4 shrink-0 max-sm:hidden" />
                )}
              </CommandItem>
            ))}
          </CommandList>
          <p
            aria-hidden
            className="flex shrink-0 gap-4 border-t border-border px-1.5 pt-2 pb-1 text-xs text-foreground/60 pointer-coarse:hidden"
          >
            {hints.map(([keys, label]) => (
              <span key={keys} className="flex items-center gap-1.5">
                <kbd className="font-mono text-foreground">{keys}</kbd>
                {label}
              </span>
            ))}
          </p>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export { ComponentPalette };

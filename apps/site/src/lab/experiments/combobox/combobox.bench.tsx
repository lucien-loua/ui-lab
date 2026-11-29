import { CaretDownIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxClear,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxField,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
  ComboboxValue,
} from "@/components/ui/combobox";
import type { BenchProps } from "@/lab/types";

const frameworks = [
  { value: "astro", label: "Astro" },
  { value: "next", label: "Next.js" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "gatsby", label: "Gatsby", disabled: true },
];

const labelOf = (value: string) =>
  frameworks.find((framework) => framework.value === value)?.label ?? value;

const isStrings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const ComboboxBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [field, setField] = useState<HTMLDivElement | null>(null);
  const shared = {
    items: settings.items ? frameworks : undefined,
    disabled: settings.disabled,
    readOnly: settings.readOnly,
    required: settings.required,
    autoHighlight: settings.autoHighlight,
    allowCustomValue: settings.custom,
    itemToLabel: labelOf,
    name: "framework",
    onValueChange: (_: unknown, details: { source: string; cancel: () => void }) => {
      onChange(details);
    },
  };
  const actions = (
    <>
      {settings.clear && (
        <ComboboxClear aria-label="Clear framework">
          <XIcon aria-hidden />
        </ComboboxClear>
      )}
      <ComboboxTrigger aria-label="Show frameworks">
        <CaretDownIcon aria-hidden />
      </ComboboxTrigger>
    </>
  );
  const content = (
    <ComboboxContent anchor={field}>
      <ComboboxEmpty>No framework found.</ComboboxEmpty>
      <ComboboxList>
        {frameworks.map((framework) => (
          <ComboboxItem
            key={framework.value}
            value={framework.value}
            label={framework.label}
            disabled={framework.disabled}
          >
            {framework.label}
            <ComboboxItemIndicator />
          </ComboboxItem>
        ))}
      </ComboboxList>
    </ComboboxContent>
  );
  return (
    <div
      className="flex w-64 flex-col items-stretch gap-2 in-data-sized:w-full"
      data-agent-confirm={confirm}
    >
      {settings.multiple ? (
        <Combobox key="multiple" multiple {...shared}>
          <ComboboxLabel>Framework</ComboboxLabel>
          <ComboboxField ref={setField}>
            <ComboboxChips>
              <ComboboxValue>
                {(state) =>
                  (isStrings(state.value) ? state.value : []).map((value, index) => (
                    <ComboboxChip key={value} value={value}>
                      {state.labels[index]}
                      <ComboboxChipRemove aria-label={`Remove ${state.labels[index]}`} />
                    </ComboboxChip>
                  ))
                }
              </ComboboxValue>
              <ComboboxInput placeholder="Add a framework" />
            </ComboboxChips>
            {actions}
          </ComboboxField>
          {content}
        </Combobox>
      ) : (
        <Combobox key="single" {...shared}>
          <ComboboxLabel>Framework</ComboboxLabel>
          <ComboboxField ref={setField}>
            <ComboboxInput placeholder="Select a framework" />
            {actions}
          </ComboboxField>
          {content}
        </Combobox>
      )}
    </div>
  );
};

export { ComboboxBench, frameworks, labelOf };

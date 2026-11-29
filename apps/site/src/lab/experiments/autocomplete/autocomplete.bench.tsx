import { CaretDownIcon, XIcon } from "@phosphor-icons/react";
import {
  Autocomplete,
  AutocompleteClear,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteLabel,
  AutocompleteList,
  AutocompleteTrigger,
} from "@/components/ui/autocomplete";
import type { BenchProps } from "@/lab/types";

const fruits = [
  "Apple",
  "Apricot",
  "Banana",
  "Blueberry",
  "Cherry",
  "Mango",
  "Orange",
  "Peach",
  "Pineapple",
];

const AutocompleteBench = ({ settings, confirm, onChange }: BenchProps) => (
  <div className="flex w-64 flex-col items-stretch gap-2 in-data-sized:w-full">
    <Autocomplete
      disabled={settings.disabled}
      readOnly={settings.readOnly}
      required={settings.required}
      autoHighlight={settings.autoHighlight}
      inlineComplete={settings.inline}
      openOnFocus={settings.openOnFocus}
      name="fruit"
      onValueChange={(_, details) => {
        onChange(details);
      }}
    >
      <AutocompleteLabel>Favorite fruit</AutocompleteLabel>
      <div className="flex items-center gap-1" data-agent-confirm={confirm}>
        <AutocompleteInput placeholder="e.g. Mango" />
        {settings.clear && (
          <>
            <AutocompleteClear aria-label="Clear fruit">
              <XIcon aria-hidden />
            </AutocompleteClear>
            <AutocompleteTrigger aria-label="Show fruits">
              <CaretDownIcon aria-hidden />
            </AutocompleteTrigger>
          </>
        )}
      </div>
      <AutocompleteContent>
        <AutocompleteEmpty>No fruits found.</AutocompleteEmpty>
        <AutocompleteList>
          {fruits.map((fruit) => (
            <AutocompleteItem key={fruit} value={fruit}>
              {fruit}
            </AutocompleteItem>
          ))}
          <AutocompleteItem value="Durian" disabled>
            Durian
          </AutocompleteItem>
        </AutocompleteList>
      </AutocompleteContent>
    </Autocomplete>
  </div>
);

export { AutocompleteBench, fruits };

import type { Settings } from "@/lab/types";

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

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const autocompleteCode = (settings: Settings) => {
  const root = [
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    settings.autoHighlight && "autoHighlight",
    settings.inline && "inlineComplete",
    settings.openOnFocus && "openOnFocus",
    'name="fruit"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const buttons = settings.clear
    ? `
<AutocompleteClear aria-label="Clear fruit">
  <XIcon aria-hidden />
</AutocompleteClear>
<AutocompleteTrigger aria-label="Show fruits">
  <CaretDownIcon aria-hidden />
</AutocompleteTrigger>`
    : "";
  const field = `<div className="flex items-center gap-1"${settings.confirm ? '\n  data-agent-confirm="Changes the fruit"' : ""}>
  <AutocompleteInput placeholder="e.g. Mango" />${indent(buttons, 2)}
</div>`;
  const wrapper = [
    'className="flex w-64 flex-col items-stretch gap-2"',
    settings.rtl && 'dir="rtl"',
  ]
    .filter(Boolean)
    .join(" ");

  return `import { CaretDownIcon, XIcon } from "@phosphor-icons/react";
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

const fruits = [${fruits.map((fruit) => `"${fruit}"`).join(", ")}];

function FavoriteFruit() {
  return (
    <div ${wrapper}>
      <Autocomplete
${indent(root.join("\n"), 8)}
      >
        <AutocompleteLabel>Favorite fruit</AutocompleteLabel>
${indent(field, 8)}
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
}

export { FavoriteFruit };
`;
};

export { autocompleteCode, fruits };

import type { Settings } from "@/lab/types";

const frameworks = [
  { value: "astro", label: "Astro" },
  { value: "next", label: "Next.js" },
  { value: "nuxt", label: "Nuxt" },
  { value: "remix", label: "Remix" },
  { value: "sveltekit", label: "SvelteKit" },
  { value: "gatsby", label: "Gatsby", disabled: true },
];

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const comboboxCode = (settings: Settings) => {
  const root = [
    settings.multiple && "multiple",
    settings.items && "items={frameworks}",
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    settings.autoHighlight && "autoHighlight",
    settings.custom && "allowCustomValue",
    "itemToLabel={labelOf}",
    'name="framework"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const buttons = [
    settings.clear &&
      '<ComboboxClear aria-label="Clear framework">\n  <XIcon aria-hidden />\n</ComboboxClear>',
    '<ComboboxTrigger aria-label="Show frameworks">\n  <CaretDownIcon aria-hidden />\n</ComboboxTrigger>',
  ]
    .filter(Boolean)
    .join("\n");
  const field = settings.multiple
    ? `<ComboboxChips>
  <ComboboxValue>
    {(state) =>
      (state.value as string[]).map((value, index) => (
        <ComboboxChip key={value} value={value}>
          {state.labels[index]}
          <ComboboxChipRemove aria-label={\`Remove \${state.labels[index]}\`} />
        </ComboboxChip>
      ))
    }
  </ComboboxValue>
  <ComboboxInput placeholder="Add a framework" />
</ComboboxChips>`
    : '<ComboboxInput placeholder="Select a framework" />';
  const component = `<Combobox
${indent(root.join("\n"), 2)}
>
  <ComboboxLabel>Framework</ComboboxLabel>
  <ComboboxField ref={setField}>
${indent(`${field}\n${buttons}`, 4)}
  </ComboboxField>
  <ComboboxContent anchor={field}>
    <ComboboxEmpty>No framework found.</ComboboxEmpty>
    <ComboboxList>
      {frameworks.map((framework) => (
        <ComboboxItem key={framework.value} {...framework}>
          {framework.label}
          <ComboboxItemIndicator />
        </ComboboxItem>
      ))}
    </ComboboxList>
  </ComboboxContent>
</Combobox>`;
  const guards = [
    settings.rtl && 'dir="rtl"',
    settings.confirm && 'data-agent-confirm="Changes the framework"',
    settings.secret && "data-agent-secret",
  ].filter(Boolean);
  const wrapper = ['className="flex w-64 flex-col gap-2"', ...guards].join(" ");
  const body = `<div ${wrapper}>\n${indent(component, 2)}\n</div>`;
  const parts = [
    "Combobox",
    ...(settings.multiple ? ["ComboboxChip", "ComboboxChipRemove", "ComboboxChips"] : []),
    ...(settings.clear ? ["ComboboxClear"] : []),
    "ComboboxContent",
    "ComboboxEmpty",
    "ComboboxField",
    "ComboboxInput",
    "ComboboxItem",
    "ComboboxItemIndicator",
    "ComboboxLabel",
    "ComboboxList",
    "ComboboxTrigger",
    ...(settings.multiple ? ["ComboboxValue"] : []),
  ];
  const icons = ["CaretDownIcon", ...(settings.clear ? ["XIcon"] : [])];

  return `import { ${icons.join(", ")} } from "@phosphor-icons/react";
import { useState } from "react";
import {
${parts.map((part) => `  ${part},`).join("\n")}
} from "@/components/ui/combobox";

const frameworks = [
${frameworks.map((f) => `  { value: "${f.value}", label: "${f.label}"${f.disabled === true ? ", disabled: true" : ""} },`).join("\n")}
];

const labelOf = (value: string) =>
  frameworks.find((framework) => framework.value === value)?.label ?? value;

function FrameworkCombobox() {
  const [field, setField] = useState<HTMLDivElement | null>(null);
  return (
${indent(body, 4)}
  );
}

export { FrameworkCombobox };
`;
};

export { comboboxCode, frameworks };

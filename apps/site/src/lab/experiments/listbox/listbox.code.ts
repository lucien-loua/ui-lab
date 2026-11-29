import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const listboxCode = (settings: Settings) => {
  const root = [
    settings.multiple ? "multiple" : undefined,
    settings.multiple ? 'defaultValue={["mentions"]}' : 'defaultValue="mentions"',
    !settings.multiple && settings.deselectable && "deselectable",
    settings.manual ? 'activation="manual"' : 'activation="automatic"',
    settings.disabled && "disabled",
    settings.readOnly && "readOnly",
    settings.required && "required",
    'name="topics"',
    settings.confirm && 'data-agent-confirm="Changes the topics"',
    settings.cancel &&
      'onValueChange={(value, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const wrapper = ['className="w-64"', settings.rtl && 'dir="rtl"'].filter(Boolean).join(" ");

  return `import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox";

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "sign-ins", label: "New sign-ins" },
  { value: "billing", label: "Billing", disabled: true },
];

function EmailTopics() {
  return (
    <Field ${wrapper}>
      <FieldLabel>Email me about</FieldLabel>
      <Listbox
${indent(root.join("\n"), 8)}
      >
        {topics.map((topic) => (
          <ListboxItem key={topic.value} value={topic.value} disabled={topic.disabled}>
            {topic.label}
            <ListboxItemIndicator />
          </ListboxItem>
        ))}
      </Listbox>
      <FieldDescription>Billing emails are always on.</FieldDescription>
    </Field>
  );
}

export { EmailTopics };
`;
};

export { listboxCode };

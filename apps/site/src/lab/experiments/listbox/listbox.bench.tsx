import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/components/ui/listbox";
import type { BenchProps } from "@/lab/types";

const topics = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "reactions", label: "Reactions" },
  { value: "sign-ins", label: "New sign-ins" },
  { value: "billing", label: "Billing", disabled: true },
];

const ListboxBench = ({ settings, confirm, onChange }: BenchProps) => {
  const shared = {
    name: "topics",
    activation: settings.manual ? ("manual" as const) : ("automatic" as const),
    disabled: settings.disabled,
    readOnly: settings.readOnly,
    required: settings.required,
    "data-agent-confirm": confirm,
  };
  const items = topics.map((topic) => (
    <ListboxItem key={topic.value} value={topic.value} disabled={topic.disabled}>
      {topic.label}
      <ListboxItemIndicator />
    </ListboxItem>
  ));
  return (
    <Field className="w-64 in-data-sized:w-full">
      <FieldLabel>Email me about</FieldLabel>
      {settings.multiple ? (
        <Listbox
          key="multiple"
          multiple
          defaultValue={["mentions"]}
          {...shared}
          onValueChange={(_, details) => {
            onChange(details);
          }}
        >
          {items}
        </Listbox>
      ) : (
        <Listbox
          key="single"
          defaultValue="mentions"
          deselectable={settings.deselectable}
          {...shared}
          onValueChange={(_, details) => {
            onChange(details);
          }}
        >
          {items}
        </Listbox>
      )}
      <FieldDescription>Billing emails are always on.</FieldDescription>
    </Field>
  );
};

export { ListboxBench, topics };

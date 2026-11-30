import type { Settings } from "@/lab/types";

const preference = (settings: Settings, name: string, values: string[], indent: string) => {
  const lines = [
    `values: [${values.map((value) => `"${value}"`).join(", ")}],`,
    `defaultValue: "${values[0]}",`,
    `attribute: "data-${name}",`,
    settings.global && "global: true,",
    settings.save && `storage: createLocalStorage("files-${name}"),`,
    ...(settings.cancel
      ? [
          "onValueChange: (_value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "},",
        ]
      : []),
  ].filter(Boolean);
  return `const ${name} = createPreference({
${lines.map((line) => `${indent}${line}`).join("\n")}
});`;
};

const preferencesCode = (settings: Settings) => {
  const wrapper = [
    'className="flex w-80 flex-col gap-4"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");
  const confirm = settings.confirm ? '\n            data-agent-confirm="Changes the view"' : "";
  const trash = settings.shared
    ? `
      <Preferences preferences={[view]}>
        <Files label="Trash" />
      </Preferences>`
    : "";

  return `import { ${settings.save ? "createLocalStorage, " : ""}createPreference } from "@ui-sdk/core";
import type { Preference } from "@ui-sdk/core";
import { usePreference } from "@ui-sdk/react/preferences";
import { Field, FieldLabel } from "@/components/ui/field";
import { Preferences } from "@/components/ui/preferences";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";

${preference(settings, "view", ["list", "grid"], "  ")}

${preference(settings, "density", ["regular", "compact"], "  ")}

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
];

function Choice<Value extends string>({
  label,
  preference,
  options,
  ...props
}: {
  label: string;
  preference: Preference<Value>;
  options: { value: Value; label: string }[];
  "data-agent-confirm"?: string;
}) {
  const { value: current } = usePreference(preference);
  return (
    <Field className="w-fit">
      <FieldLabel>{label}</FieldLabel>
      <SegmentedControl
        {...props}
        value={current}
        onValueChange={(next, details) => {
          const option = options.find((candidate) => candidate.value === next);
          if (option === undefined || !preference.set(option.value, details)) {
            details.cancel();
          }
        }}
      >
        <SegmentedControlIndicator />
        {options.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </Field>
  );
}

function Files({ label }: { label: string }) {
  return (
    <ul
      aria-label={label}
      className="grid gap-2 text-sm in-data-[density=compact]:gap-1 in-data-[view=grid]:grid-cols-2"
    >
      {files.map((file) => (
        <li
          key={file.name}
          className="flex min-w-0 justify-between gap-x-3 p-3 inset-ring inset-ring-border in-data-[density=compact]:px-2 in-data-[density=compact]:py-1 in-data-[view=grid]:flex-col"
        >
          <span className="truncate">{file.name}</span>
          <span className="shrink-0 text-muted-foreground"><bdi>{file.detail}</bdi></span>
        </li>
      ))}
    </ul>
  );
}

function FileBrowser() {
  return (
    <div ${wrapper}>
      <Preferences preferences={[view, density]}>
        <div className="flex flex-wrap gap-4">
          <Choice
            label="View"
            preference={view}
            options={[
              { value: "list", label: "List" },
              { value: "grid", label: "Grid" },
            ]}${confirm}
          />
          <Choice
            label="Density"
            preference={density}
            options={[
              { value: "regular", label: "Regular" },
              { value: "compact", label: "Compact" },
            ]}
          />
        </div>
        <Files label="Files" />
      </Preferences>${trash}
    </div>
  );
}

export { FileBrowser };
`;
};

export { preferencesCode };

import { createLocalStorage, createPreference } from "@ui-sdk/core";
import type { Preference } from "@ui-sdk/core";
import { usePreference } from "@ui-sdk/react/preferences";
import { useEffect, useMemo } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Preferences } from "@/components/ui/preferences";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { Result } from "@/lab/experiments/result";
import type { BenchProps, Settings } from "@/lab/types";

const files = [
  { name: "Q3 roadmap.pdf", detail: "2.4 MB" },
  { name: "Launch checklist.md", detail: "12 KB" },
  { name: "Offsite photos", detail: "24 items" },
  { name: "Brand assets.zip", detail: "18 MB" },
];

const createFilePreferences = ({ save, global }: Settings) => {
  let listener: BenchProps["onChange"] | null = null;
  const onValueChange = (_value: string, details: Parameters<BenchProps["onChange"]>[0]) => {
    listener?.(details);
  };
  return {
    view: createPreference({
      values: ["list", "grid"],
      defaultValue: "list",
      attribute: "data-view",
      global,
      storage: save ? createLocalStorage("lab-files-view") : undefined,
      onValueChange,
    }),
    density: createPreference({
      values: ["regular", "compact"],
      defaultValue: "regular",
      attribute: "data-density",
      global,
      storage: save ? createLocalStorage("lab-files-density") : undefined,
      onValueChange,
    }),
    listen: (next: BenchProps["onChange"]) => {
      listener = next;
      return () => {
        listener = null;
      };
    },
  };
};

const Choice = <Value extends string>({
  label,
  preference,
  options,
  ...props
}: {
  label: string;
  preference: Preference<Value>;
  options: { value: Value; label: string }[];
  "data-agent-confirm"?: string;
}) => {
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
};

const Files = ({ label }: { label: string }) => (
  <div className="flex flex-col gap-2 text-sm">
    <p aria-hidden className="text-muted-foreground">
      {label}
    </p>
    <ul
      aria-label={label}
      className="grid gap-2 in-data-[density=compact]:gap-1 in-data-[view=grid]:grid-cols-2"
    >
      {files.map((file) => (
        <li
          key={file.name}
          className="flex min-w-0 justify-between gap-x-3 p-3 inset-ring inset-ring-border in-data-[density=compact]:px-2 in-data-[density=compact]:py-1 in-data-[view=grid]:flex-col"
        >
          <span className="truncate">{file.name}</span>
          <span className="shrink-0 text-muted-foreground">
            <bdi>{file.detail}</bdi>
          </span>
        </li>
      ))}
    </ul>
  </div>
);

const clearPage = () => {
  const { dataset } = document.documentElement;
  delete dataset.view;
  delete dataset.density;
};

const FileBrowser = ({ settings, confirm, onChange }: BenchProps) => {
  const { save, global } = settings;
  const { view, density, listen } = useMemo(
    () => createFilePreferences({ save, global }),
    [save, global],
  );
  useEffect(() => listen(onChange), [listen, onChange]);
  useEffect(() => clearPage, []);
  const shown = [usePreference(view).value, usePreference(density).value];
  return (
    <div className="flex w-80 flex-col gap-4 in-data-sized:w-full">
      <Preferences preferences={[view, density]}>
        <div className="flex flex-wrap gap-4">
          <Choice
            label="View"
            preference={view}
            options={[
              { value: "list", label: "List" },
              { value: "grid", label: "Grid" },
            ]}
            data-agent-confirm={confirm}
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
      </Preferences>
      {settings.shared && (
        <Preferences preferences={[view]}>
          <Files label="Trash" />
        </Preferences>
      )}
      <Result label="Applied" value={shown.join(", ")} />
    </div>
  );
};

const PreferencesBench = (props: BenchProps) => (
  <FileBrowser key={`${props.settings.save} ${props.settings.global}`} {...props} />
);

export { PreferencesBench };

import { ListIcon, SquaresFourIcon, KanbanIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";

const views = [
  { value: "list", label: "List", icon: ListIcon },
  { value: "grid", label: "Grid", icon: SquaresFourIcon },
  { value: "board", label: "Board", icon: KanbanIcon },
];

const densities = [
  { value: "compact", label: "Compact" },
  { value: "regular", label: "Regular" },
  { value: "roomy", label: "Roomy" },
];

const SegmentedControlBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [view, setView] = useState<string | null>("list");

  return (
    <div className="flex w-72 flex-col items-start gap-6">
      <Field>
        <FieldLabel>Layout</FieldLabel>
        <SegmentedControl
          value={view}
          disabled={settings.groupDisabled}
          readOnly={settings.readOnly}
          data-agent-confirm={confirm}
          onValueChange={(value, details) => {
            if (onChange(details)) {
              setView(value);
            }
          }}
        >
          <SegmentedControlIndicator followHover={settings.followHover} />
          {views.map((item) => (
            <SegmentedControlItem
              key={item.value}
              value={item.value}
              disabled={item.value === "board" && settings.disabled}
            >
              <item.icon aria-hidden />
              {item.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <FieldDescription>How the tasks are shown.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Density</FieldLabel>
        <SegmentedControl
          orientation="vertical"
          size="sm"
          defaultValue="regular"
          disabled={settings.groupDisabled}
          readOnly={settings.readOnly}
        >
          <SegmentedControlIndicator />
          {densities.map((item) => (
            <SegmentedControlItem key={item.value} value={item.value}>
              {item.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </Field>
    </div>
  );
};

export { SegmentedControlBench, densities, views };

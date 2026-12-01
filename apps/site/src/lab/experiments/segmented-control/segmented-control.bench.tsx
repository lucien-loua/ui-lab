import { ListIcon, SquaresFourIcon, KanbanIcon } from "@phosphor-icons/react";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { densities, views } from "@/lab/experiments/segmented-control/segmented-control.code";

const icons = new Map([
  ["list", ListIcon],
  ["grid", SquaresFourIcon],
  ["board", KanbanIcon],
]);

const items = views.map((view) => ({ ...view, icon: icons.get(view.value) ?? ListIcon }));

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
          {items.map((item) => (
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

export { SegmentedControlBench };

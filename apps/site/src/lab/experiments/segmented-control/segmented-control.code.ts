import type { Settings } from "@/lab/types";

const densities = [
  { value: "compact", label: "Compact" },
  { value: "regular", label: "Regular" },
  { value: "roomy", label: "Roomy" },
];

const views = [
  { value: "list", label: "List" },
  { value: "grid", label: "Grid" },
  { value: "board", label: "Board" },
];

const icons: Record<string, string> = {
  list: "ListIcon",
  grid: "SquaresFourIcon",
  board: "KanbanIcon",
};

const attributes = (lines: (string | false | undefined)[]) =>
  lines.map((line) => `          ${line}`).join("\n");

const segmentedControlCode = (settings: Settings) => {
  const locks = [settings.groupDisabled && "disabled", settings.readOnly && "readOnly"].filter(
    Boolean,
  );
  const layout = [
    "value={view}",
    ...locks,
    settings.confirm && 'data-agent-confirm="Changes the layout"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "  else setView(value);",
          "}}",
        ]
      : ["onValueChange={setView}"]),
  ].filter(Boolean);
  const items = views
    .map(
      ({ value, label }) =>
        `          <SegmentedControlItem value="${value}"${value === "board" && settings.disabled ? " disabled" : ""}>
            <${icons[value]} aria-hidden />
            ${label}
          </SegmentedControlItem>`,
    )
    .join("\n");
  const density = densities
    .map(
      ({ value, label }) =>
        `          <SegmentedControlItem value="${value}">
            ${label}
          </SegmentedControlItem>`,
    )
    .join("\n");

  return `import { KanbanIcon, ListIcon, SquaresFourIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";

function ViewOptions() {
  const [view, setView] = useState<string | null>("list");

  return (
    <div className="flex w-72 flex-col items-start gap-6"${settings.rtl ? ' dir="rtl"' : ""}>
      <Field>
        <FieldLabel>Layout</FieldLabel>
        <SegmentedControl
${attributes(layout)}
        >
          <SegmentedControlIndicator${settings.followHover ? " followHover" : ""} />
${items}
        </SegmentedControl>
        <FieldDescription>How the tasks are shown.</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Density</FieldLabel>
        <SegmentedControl
${attributes(['orientation="vertical"', 'size="sm"', 'defaultValue="regular"', ...locks])}
        >
          <SegmentedControlIndicator />
${density}
        </SegmentedControl>
      </Field>
    </div>
  );
}

export { ViewOptions };
`;
};

export { segmentedControlCode, densities, views };

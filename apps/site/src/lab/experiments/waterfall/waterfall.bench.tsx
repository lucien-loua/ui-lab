import { visibleWaterfallRows } from "@ui-sdk/react/waterfall";
import { useState } from "react";
import {
  Waterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallRow,
  WaterfallRowHeader,
} from "@/components/ui/waterfall";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const steps = [
  {
    value: "build",
    label: "build",
    start: 0,
    duration: 900,
    children: [
      { value: "install", label: "install", start: 0, duration: 300 },
      {
        value: "compile",
        label: "compile",
        start: 300,
        duration: 600,
        children: [{ value: "types", label: "types", start: 320, duration: 240 }],
      },
    ],
  },
  { value: "deploy", label: "deploy", start: 900, duration: 120 },
];

const WaterfallBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [value, setValue] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(["build"]);
  return (
    <div className="flex w-96 flex-col gap-4 in-data-sized:w-full max-sm:w-80">
      <Waterfall
        aria-label="Build steps"
        items={steps}
        locale="en-US"
        format={{ style: "unit", unit: "millisecond" }}
        agentLabel={
          settings.namesOnly
            ? undefined
            : (span) => `${span.label}, starts at ${span.start} ms, lasts ${span.duration} ms`
        }
        value={value}
        expanded={expanded}
        onValueChange={(next, details) => {
          if (onChange(details)) {
            setValue(next);
          }
        }}
        onExpandedChange={(next, details) => {
          if (onChange(details)) {
            setExpanded(next);
          }
        }}
        data-agent-confirm={confirm}
      >
        <WaterfallHeaderRow>
          <WaterfallColumnHeader>Step</WaterfallColumnHeader>
          <WaterfallColumnHeader>Time</WaterfallColumnHeader>
          <WaterfallColumnHeader aria-label="Timeline">
            <WaterfallAxis maxTicks={3} />
          </WaterfallColumnHeader>
        </WaterfallHeaderRow>
        {visibleWaterfallRows(steps, expanded).map(({ item }) => (
          <WaterfallRow key={item.value} value={item.value}>
            <WaterfallRowHeader>
              {item.children === undefined ? (
                <span aria-hidden className="size-4 shrink-0" />
              ) : (
                <WaterfallIndicator />
              )}
              {item.label}
            </WaterfallRowHeader>
            <WaterfallCell>{item.duration} ms</WaterfallCell>
            <WaterfallBar />
          </WaterfallRow>
        ))}
      </Waterfall>
      <Result label="Selected" value={value ?? "Nothing"} />
    </div>
  );
};

export { WaterfallBench };

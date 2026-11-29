import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const waterfallCode = (settings: Settings) => {
  const root = [
    'aria-label="Build steps"',
    "items={steps}",
    'locale="en-US"',
    'format={{ style: "unit", unit: "millisecond" }}',
    !settings.namesOnly &&
      `agentLabel={(span) =>\n  \`\${span.label}, starts at \${span.start} ms, lasts \${span.duration} ms\`\n}`,
    "expanded={expanded}",
    "onExpandedChange={(next) => setExpanded(next)}",
    settings.confirm && 'data-agent-confirm="Changes the trace view"',
    settings.secret && "data-agent-secret",
    settings.rtl && 'dir="rtl"',
    'className="w-96"',
  ].filter(Boolean);

  return `import { visibleWaterfallRows } from "@ui-sdk/react/waterfall";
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

function BuildTrace() {
  const [expanded, setExpanded] = useState(["build"]);
  return (
    <Waterfall
${indent(root.join("\n"), 6)}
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
  );
}

export { BuildTrace };
`;
};

export { waterfallCode };

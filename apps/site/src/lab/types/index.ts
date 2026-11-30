import type { AgentStep, createAgent } from "@ui-sdk/react/agent";

type Query = Parameters<ReturnType<typeof createAgent>["query"]>[0];

type Example = {
  label: string;
  description: string;
  settings?: Record<string, boolean>;
} & ({ steps: AgentStep[] } | { query: Query });

type Settings = Record<string, boolean>;

interface Control {
  key: string;
  label: string;
  description: string;
  needsHeight?: boolean;
}

interface BenchProps {
  settings: Settings;
  confirm?: string;
  onChange: (details: { source: string; cancel: () => void }) => boolean;
}

interface Experiment {
  id: string;
  name: string;
  confirm: string;
  controls: Control[];
  examples: Example[];
  notes: string[];
  browserNotes?: string[];
  code: (settings: Settings) => string;
  Bench: (props: BenchProps) => React.ReactNode;
}

export type { BenchProps, Control, Example, Experiment, Query, Settings };

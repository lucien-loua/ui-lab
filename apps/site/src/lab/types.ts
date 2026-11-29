import type { Example } from "@/lab/console/runs";

type Settings = Record<string, boolean>;

type Control = {
  key: string;
  label: string;
  description: string;
  // Turning it on in the settings closes the bottom panel, for a taller bench.
  needsHeight?: boolean;
};

type BenchProps = {
  settings: Settings;
  // The `data-agent-confirm` sentence for the control the agent changes, when it is switched on.
  confirm?: string;
  // Returns false once the app has cancelled the change.
  onChange: (details: { source: string; cancel: () => void }) => boolean;
};

type Experiment = {
  id: string;
  name: string;
  // What `data-agent-confirm` says an agent step on the bench would do.
  confirm: string;
  controls: Control[];
  examples: Example[];
  // What the lab has verified about it, given to coding agents over MCP.
  notes: string[];
  // What the lab has checked by hand in a browser, where jsdom can't tell.
  browserNotes?: string[];
  // The component as an app would write it with these settings.
  code: (settings: Settings) => string;
  Bench: (props: BenchProps) => React.ReactNode;
};

export type { BenchProps, Control, Experiment, Settings };

import type { Example } from "@/lab/runs";

type Settings = Record<string, boolean>;

type BenchProps = {
  settings: Settings;
  // Returns false once the app has cancelled the change.
  onChange: (details: { source: string; cancel: () => void }) => boolean;
};

type Experiment = {
  id: string;
  name: string;
  controls: { key: string; label: string }[];
  examples: Example[];
  // The component as an app would write it with these settings.
  code: (settings: Settings) => string;
  Bench: (props: BenchProps) => React.ReactNode;
};

export type { BenchProps, Experiment, Settings };

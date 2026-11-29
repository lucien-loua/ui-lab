import type { AgentStep } from "@ui-sdk/react/agent";
import { useEffect, useState } from "react";
import type { getAgent } from "@/lab/agent/bridge";

type Query = Parameters<ReturnType<typeof getAgent>["query"]>[0];

type Mode = "act" | "query";

type Example = {
  label: string;
  description: string;
  // Settings the example needs. Picking it turns them on, so it works from any starting point.
  settings?: Record<string, boolean>;
} & ({ steps: AgentStep[] } | { query: Query });

type Run = {
  id: string;
  mode: Mode;
  source: string;
  at: number;
  duration: number;
  ok: boolean;
  count: string;
  error?: string;
  result: unknown;
};

const limit = 30;

function useRuns(experiment: string) {
  const key = `lab-runs:${experiment}`;
  const [runs, setRuns] = useState<Run[]>([]);

  useEffect(() => {
    try {
      setRuns(JSON.parse(localStorage.getItem(key) ?? "[]") as Run[]);
    } catch {
      // Blocked storage or an unreadable entry: start with an empty history.
    }
  }, [key]);

  const save = (next: Run[]) => {
    setRuns(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // The history then lasts until the next reload.
    }
  };

  return {
    runs,
    add: (run: Run) => save([run, ...runs].slice(0, limit)),
    clear: () => save([]),
  };
}

export { useRuns };
export type { Example, Mode, Query, Run };

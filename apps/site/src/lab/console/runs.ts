import type { AgentStep } from "@ui-sdk/react/agent";
import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";
import type { getAgent } from "@/lab/agent/bridge";

type Query = Parameters<ReturnType<typeof getAgent>["query"]>[0];

type Mode = "act" | "query";

const isMode = (value: unknown): value is Mode => value === "act" || value === "query";

type Example = {
  label: string;
  description: string;
  // Settings the example needs. Picking it turns them on, so it works from any starting point.
  settings?: Record<string, boolean>;
} & ({ steps: AgentStep[] } | { query: Query });

interface Run {
  id: string;
  mode: Mode;
  source: string;
  at: number;
  duration: number;
  ok: boolean;
  count: string;
  error?: string;
  result: unknown;
}

const limit = 30;

const runsSchema: z.ZodType<Run[]> = z.array(
  z.object({
    id: z.string(),
    mode: z.enum(["act", "query"]),
    source: z.string(),
    at: z.number(),
    duration: z.number(),
    ok: z.boolean(),
    count: z.string(),
    error: z.string().optional(),
    result: z.unknown(),
  }),
);

const listeners = new Set<() => void>();
// Where the history lives when the browser blocks storage, until the next reload.
const memory = new Map<string, string>();

const readSaved = (key: string) => {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    removeEventListener("storage", onChange);
  };
};

// An unreadable entry, from an older version or by hand, starts an empty history.
const parseRuns = (saved: string | null): Run[] => {
  if (saved === null) {
    return [];
  }
  try {
    const parsed = runsSchema.safeParse(JSON.parse(saved));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
};

const useRuns = (experiment: string) => {
  const key = `lab-runs:${experiment}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => readSaved(key),
    () => null,
  );
  const runs = useMemo(() => parseRuns(saved), [saved]);

  const save = (next: Run[]) => {
    const value = JSON.stringify(next);
    memory.set(key, value);
    try {
      localStorage.setItem(key, value);
    } catch {
      // Kept in memory, see above.
    }
    for (const listener of listeners) {
      listener();
    }
  };

  return {
    runs,
    add: (run: Run) => {
      save([run, ...runs].slice(0, limit));
    },
    clear: () => {
      save([]);
    },
  };
};

export { isMode, useRuns };
export type { Example, Mode, Query, Run };

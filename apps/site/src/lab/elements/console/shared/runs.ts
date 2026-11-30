import { useMemo, useSyncExternalStore } from "react";
import { z } from "zod";

type Mode = "act" | "query";

const isMode = (value: unknown): value is Mode => value === "act" || value === "query";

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

  const store = (value: string) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  };

  const save = (next: Run[]) => {
    const value = JSON.stringify(next);
    memory.set(key, value);
    store(value);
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
export type { Mode, Run };

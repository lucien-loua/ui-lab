import type { AgentAction } from "@ui-sdk/react/agent";

type Verdict = "allowed" | "refused" | "expired" | "abandoned";

interface Question {
  id: number;
  step: AgentAction;
}

const createApprovals = () => {
  const listeners = new Set<() => void>();
  let nextId = 0;
  let open: { question: Question; settle: (verdict: Verdict) => void } | null = null;

  const set = (next: typeof open) => {
    open = next;
    for (const listener of listeners) {
      listener();
    }
  };

  const settle = (verdict: Verdict) => {
    const current = open;
    set(null);
    current?.settle(verdict);
  };

  return {
    get: () => open?.question ?? null,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    ask: async (step: AgentAction, signal: AbortSignal): Promise<Verdict> => {
      settle("expired");
      const { promise, resolve } = Promise.withResolvers<Verdict>();
      const id = nextId;
      nextId += 1;
      signal.addEventListener(
        "abort",
        () => {
          if (open?.question.id === id) {
            settle("expired");
          }
        },
        { once: true },
      );
      set({ question: { id, step }, settle: resolve });
      return await promise;
    },
    answer: (id: number, yes: boolean) => {
      if (open?.question.id === id) {
        settle(yes ? "allowed" : "refused");
      }
    },
    refuse: () => {
      settle("refused");
    },
    abandon: () => {
      settle("abandoned");
    },
  };
};

export { createApprovals };
export type { Question, Verdict };

import {
  registerTools,
  type AgentAction,
  type AgentComponent,
  type AgentStep,
} from "@ui-sdk/react/agent";
import { useCallback, useEffect, useRef, useState } from "react";
import { getAgent, setAllow } from "@/lab/agent/bridge";
import type { Query } from "@/lab/console/runs";

type Policy = "allow" | "ask" | "refuse";

type Change = {
  component: string;
  key: string;
  previous: string;
  value: string;
  reason: string;
};

// A component's change, or a message about what the agent was allowed or failed to do.
type Entry = { id: number; time: string; source: string; text?: string; change?: Change };

type Pending = { step: AgentAction; answer: (yes: boolean) => void };

const show = (value: unknown) => JSON.stringify(value) ?? "undefined";

function useBridge(version: string) {
  const [snapshot, setSnapshot] = useState<AgentComponent[]>([]);
  const [journal, setJournal] = useState<Entry[]>([]);
  const [policy, setPolicy] = useState<Policy>("allow");
  const [pending, setPending] = useState<Pending | null>(null);
  const [webmcp, setWebmcp] = useState<boolean | null>(null);
  const nextId = useRef(0);

  const add = useCallback((source: string, content: Pick<Entry, "text" | "change">) => {
    const time = new Date().toLocaleTimeString();
    const entry = { id: nextId.current++, time, source, ...content };
    setJournal((entries) => [entry, ...entries].slice(0, 100));
  }, []);
  const log = useCallback((source: string, text: string) => add(source, { text }), [add]);

  const refresh = useCallback(() => {
    setSnapshot(
      getAgent()
        .snapshot()
        .filter((entry) => !entry.offPage),
    );
  }, []);

  useEffect(() => {
    setAllow((step, signal) => {
      const name = `${step.action} on ${step.label ?? step.ref}`;
      if (policy === "refuse") {
        log("lab", `Refused ${name}`);
        return false;
      }
      // A marked step needs a person even when the policy allows everything else.
      if (policy === "allow" && !step.confirm) return true;
      return new Promise<boolean>((resolve) => {
        const answer = (yes: boolean) => {
          setPending(null);
          log("lab", `${yes ? "Allowed" : "Refused"} ${name}`);
          resolve(yes);
        };
        signal.addEventListener("abort", () => answer(false), { once: true });
        setPending({ step, answer });
      });
    });
  }, [policy, log]);

  useEffect(() => {
    const agent = getAgent();
    setWebmcp("modelContext" in document);
    // The bridge's own allow already asks the person, so WebMCP doesn't ask twice.
    const unregister = registerTools(agent, { allow: () => true });
    const unsubscribe = agent.subscribe((change) => {
      add(change.source, {
        change: {
          component: change.label ?? change.component,
          key: change.key,
          previous: show(change.previous),
          value: show(change.value),
          reason: change.reason,
        },
      });
      // The listener runs before the component has rendered the change.
      setTimeout(refresh);
    });
    return () => {
      unsubscribe();
      unregister();
    };
  }, [add, refresh]);

  useEffect(() => {
    const timer = setTimeout(refresh, 50);
    return () => clearTimeout(timer);
  }, [version, refresh]);

  const act = async (steps: AgentStep[]) => {
    const result = await getAgent().act({ steps });
    if (result.error) log("agent", `Failed: ${result.error.message}`);
    refresh();
    return result;
  };

  const query = async (input: Query) => {
    const result = await getAgent().query(input);
    if ("error" in result) log("agent", `Query failed: ${result.error}`);
    return result;
  };

  return {
    snapshot,
    journal,
    clearJournal: () => setJournal([]),
    log,
    refresh,
    act,
    query,
    policy,
    setPolicy,
    pending,
    webmcp,
  };
}

export { useBridge };
type Bridge = ReturnType<typeof useBridge>;

export type { Bridge, Entry, Pending, Policy };

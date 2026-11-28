import {
  registerTools,
  type AgentAction,
  type AgentComponent,
  type AgentStep,
} from "@ui-sdk/react/agent";
import { useCallback, useEffect, useRef, useState } from "react";
import { getAgent, setAllow } from "@/lab/agent";
import type { Query } from "@/lab/runs";

type Policy = "allow" | "ask" | "refuse";

type Entry = { id: number; time: string; source: string; text: string };

type Pending = { step: AgentAction; answer: (yes: boolean) => void };

const show = (value: unknown) => JSON.stringify(value) ?? "undefined";

function useBridge(version: string) {
  const [snapshot, setSnapshot] = useState<AgentComponent[]>([]);
  const [journal, setJournal] = useState<Entry[]>([]);
  const [policy, setPolicy] = useState<Policy>("allow");
  const [pending, setPending] = useState<Pending | null>(null);
  const [webmcp, setWebmcp] = useState<boolean | null>(null);
  const nextId = useRef(0);

  const log = useCallback((source: string, text: string) => {
    const entry = { id: nextId.current++, time: new Date().toLocaleTimeString(), source, text };
    setJournal((entries) => [entry, ...entries].slice(0, 100));
  }, []);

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
      log(
        change.source,
        `${change.label ?? change.component} ${change.key}: ${show(change.previous)} → ${show(change.value)} (${change.reason})`,
      );
      // The listener runs before the component has rendered the change.
      setTimeout(refresh);
    });
    return () => {
      unsubscribe();
      unregister();
    };
  }, [log, refresh]);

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

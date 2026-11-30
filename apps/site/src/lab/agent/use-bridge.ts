import { registerTools } from "@ui-sdk/react/agent";
import type { AgentComponent, AgentStep } from "@ui-sdk/react/agent";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createApprovals } from "@/lab/agent/approvals";
import type { Verdict } from "@/lab/agent/approvals";
import { getAgent, setAllow } from "@/lab/agent/bridge";
import type { Policy } from "@/lab/lib/search";
import type { Query } from "@/lab/types";

interface Change {
  component: string;
  key: string;
  previous: string;
  value: string;
  reason: string;
}

interface Entry {
  id: number;
  time: string;
  source: string;
  text?: string;
  change?: Change;
}

const outcomes: Record<Verdict, string> = {
  allowed: "Allowed",
  refused: "Refused",
  expired: "Stopped waiting for an answer to",
  abandoned: "Left without an answer to",
};

const show = (value: unknown) => JSON.stringify(value) ?? "undefined";

const unchanged = () => {};
const subscribeNothing = () => unchanged;
const hasModelContext = () => "modelContext" in document;
const unknownOnServer = () => null;
const nothingPending = () => null;

const noComponents: AgentComponent[] = [];
let components = noComponents;
const snapshotListeners = new Set<() => void>();

const refresh = () => {
  components = getAgent()
    .snapshot()
    .filter((entry) => entry.offPage !== true);
  for (const listener of snapshotListeners) {
    listener();
  }
};

const subscribeSnapshot = (onChange: () => void) => {
  snapshotListeners.add(onChange);
  const bench = document.querySelector('main[aria-label="Bench"]');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(refresh, 50);
  };
  const observer = new MutationObserver(schedule);
  if (bench !== null) {
    observer.observe(bench, {
      attributes: true,
      characterData: true,
      childList: true,
      subtree: true,
    });
  }
  schedule();
  return () => {
    snapshotListeners.delete(onChange);
    observer.disconnect();
    clearTimeout(timer);
  };
};

const readSnapshot = () => components;
const emptySnapshot = () => noComponents;

const useBridge = (policy: Policy) => {
  const snapshot = useSyncExternalStore(subscribeSnapshot, readSnapshot, emptySnapshot);
  const [journal, setJournal] = useState<Entry[]>([]);
  const approvals = useMemo(() => createApprovals(), []);
  const pending = useSyncExternalStore(approvals.subscribe, approvals.get, nothingPending);
  const webmcp = useSyncExternalStore(subscribeNothing, hasModelContext, unknownOnServer);
  const nextId = useRef(0);

  const add = useCallback((source: string, content: Pick<Entry, "text" | "change">) => {
    const time = new Date().toLocaleTimeString();
    const id = nextId.current;
    nextId.current += 1;
    const entry = { id, time, source, ...content };
    setJournal((entries) => [entry, ...entries].slice(0, 100));
  }, []);
  const log = useCallback(
    (source: string, text: string) => {
      add(source, { text });
    },
    [add],
  );

  useEffect(() => {
    setAllow(async (step, signal) => {
      const name = `${step.action} on ${step.label ?? step.ref}`;
      if (policy === "refuse") {
        log("lab", `Refused ${name}`);
        return false;
      }
      if (policy === "allow" && (step.confirm === undefined || step.confirm === "")) {
        return true;
      }
      const verdict = await approvals.ask(step, signal);
      log("lab", `${outcomes[verdict]} ${name}`);
      if (verdict === "abandoned") {
        throw new Error(`The person left this component before answering, so ${name} didn't run.`);
      }
      return verdict === "allowed";
    });
    if (policy === "refuse") {
      approvals.refuse();
    }
    return () => {
      setAllow(() => false);
    };
  }, [policy, log, approvals]);

  useEffect(
    () => () => {
      approvals.abandon();
    },
    [approvals],
  );

  useEffect(() => {
    const agent = getAgent();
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
      setTimeout(refresh, 0);
    });
    return () => {
      unsubscribe();
      unregister();
    };
  }, [add]);

  const act = useCallback(
    async (steps: AgentStep[]) => {
      const result = await getAgent().act({ steps });
      if (result.error) {
        log("agent", `Failed: ${result.error.message}`);
      }
      refresh();
      return result;
    },
    [log],
  );

  const query = useCallback(
    async (input: Query) => {
      const result = await getAgent().query(input);
      if ("error" in result) {
        log("agent", `Query failed: ${result.error}`);
      }
      return result;
    },
    [log],
  );

  const clearJournal = useCallback(() => {
    setJournal([]);
  }, []);

  return {
    snapshot,
    journal,
    clearJournal,
    log,
    refresh,
    act,
    query,
    pending,
    answer: approvals.answer,
    webmcp,
  };
};

type Bridge = ReturnType<typeof useBridge>;

export { useBridge };
export type { Bridge, Entry };

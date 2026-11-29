import { registerTools } from "@ui-sdk/react/agent";
import type { AgentAction, AgentComponent, AgentStep } from "@ui-sdk/react/agent";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getAgent, setAllow } from "@/lab/agent/bridge";
import type { Query } from "@/lab/console/runs";

type Policy = "allow" | "ask" | "refuse";

const isPolicy = (value: unknown): value is Policy =>
  value === "allow" || value === "ask" || value === "refuse";

interface Change {
  component: string;
  key: string;
  previous: string;
  value: string;
  reason: string;
}

// A component's change, or a message about what the agent was allowed or failed to do.
interface Entry {
  id: number;
  time: string;
  source: string;
  text?: string;
  change?: Change;
}

interface Pending {
  step: AgentAction;
  answer: (yes: boolean) => void;
}

const show = (value: unknown) => JSON.stringify(value) ?? "undefined";

const unchanged = () => {
  // A browser has WebMCP or it doesn't: nothing to follow.
};
const subscribeNothing = () => unchanged;
const hasModelContext = () => "modelContext" in document;
const unknownOnServer = () => null;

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

// The snapshot follows the bench: its components change with the settings, the width or what an
// agent does, and the agent's registry catches up a moment after the bench renders.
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

const useBridge = () => {
  const snapshot = useSyncExternalStore(subscribeSnapshot, readSnapshot, emptySnapshot);
  const [journal, setJournal] = useState<Entry[]>([]);
  const [policy, setPolicy] = useState<Policy>("allow");
  const [pending, setPending] = useState<Pending | null>(null);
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
      // A marked step needs a person even when the policy allows everything else.
      if (policy === "allow" && (step.confirm === undefined || step.confirm === "")) {
        return true;
      }
      const { promise, resolve } = Promise.withResolvers<boolean>();
      const answer = (yes: boolean) => {
        setPending(null);
        log("lab", `${yes ? "Allowed" : "Refused"} ${name}`);
        resolve(yes);
      };
      signal.addEventListener(
        "abort",
        () => {
          answer(false);
        },
        { once: true },
      );
      setPending({ step, answer });
      return await promise;
    });
  }, [policy, log]);

  useEffect(() => {
    const agent = getAgent();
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
    policy,
    setPolicy,
    pending,
    webmcp,
  };
};

type Bridge = ReturnType<typeof useBridge>;

export { isPolicy, useBridge };
export type { Bridge, Entry, Pending, Policy };

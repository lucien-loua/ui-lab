import { announce } from "@ui-sdk/core";
import { createContext, use, useRef, useState } from "react";
import { useLab } from "@/lab/context";
import { firstSource } from "@/lab/elements/console/shared/examples";
import { readRequest } from "@/lab/elements/console/shared/request";
import type { Request } from "@/lab/elements/console/shared/request";
import { useRuns } from "@/lab/elements/console/shared/runs";
import type { Run } from "@/lab/elements/console/shared/runs";
import type { Mode } from "@/lab/lib/search";

interface RunnerState {
  mode: Mode;
  source: string;
  shown: Run | null;
  view: string;
  problem: string;
  running: boolean;
  runs: Run[];
}

interface RunnerActions {
  setMode: (mode: Mode) => void;
  setSource: (source: string) => void;
  setView: (view: string) => void;
  edit: (mode: Mode, source: string) => void;
  open: (run: Run) => void;
  run: (mode: Mode, source: string) => Promise<void>;
  clear: () => void;
}

interface RunnerValue {
  state: RunnerState;
  actions: RunnerActions;
}

const RunnerContext = createContext<RunnerValue | null>(null);

const useRunner = () => {
  const value = use(RunnerContext);
  if (!value) {
    throw new Error("Runner parts need a RunnerProvider.");
  }
  return value;
};

const useRunnerState = (): RunnerValue => {
  const { state: lab, actions, meta } = useLab();
  const { mode } = lab;
  const { id, examples } = meta.experiment;
  const history = useRuns(id);
  const [drafts, setDrafts] = useState(() => ({
    act: firstSource(examples, "act"),
    query: firstSource(examples, "query"),
  }));
  const [shown, setShown] = useState<Run | null>(null);
  const [view, setView] = useState("result");
  const [problem, setProblem] = useState("");
  const [running, setRunning] = useState(false);
  const busy = useRef(false);

  const setMode = (next: Mode) => {
    actions.setView({ mode: next });
  };

  const edit = (next: Mode, text: string) => {
    setMode(next);
    setDrafts((all) => ({ ...all, [next]: text }));
    setProblem("");
  };

  const send = async (request: Request) => {
    if (request.kind === "act") {
      const result = await actions.act(request.steps);
      return {
        ok: result.ok,
        count: `${result.steps?.length ?? 0}/${request.steps.length} steps`,
        error: result.error?.message,
        result,
      };
    }
    const result = await actions.query(request.query);
    const failed = "error" in result;
    return {
      ok: !failed,
      count: failed ? "no match" : `${result.length} found`,
      error: failed ? result.error : undefined,
      result,
    };
  };

  const run = async (kind: Mode, text: string) => {
    if (busy.current) {
      return;
    }
    setProblem("");
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Not valid JSON.");
      return;
    }
    const checked = readRequest(kind, input);
    if ("problem" in checked) {
      setProblem(checked.problem);
      return;
    }
    busy.current = true;
    setRunning(true);
    setView("result");
    const at = Date.now();
    const start = performance.now();
    let failure: string | undefined;
    try {
      const outcome = await send(checked.request);
      const done: Run = {
        id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
        mode: kind,
        source: text,
        at,
        duration: Math.round(performance.now() - start),
        ...outcome,
      };
      setShown(done);
      history.add(done);
      announce([done.ok ? "ok" : "failed", done.count, done.error].filter(Boolean).join(", "));
    } catch (error) {
      failure = error instanceof Error ? error.message : "The bridge refused this input.";
    }
    busy.current = false;
    setRunning(false);
    if (failure !== undefined) {
      setProblem(failure);
    }
  };

  return {
    state: { mode, source: drafts[mode], shown, view, problem, running, runs: history.runs },
    actions: {
      setMode: (next) => {
        setMode(next);
        setProblem("");
      },
      setSource: (text) => {
        setDrafts((all) => ({ ...all, [mode]: text }));
      },
      setView,
      edit,
      open: (past) => {
        edit(past.mode, past.source);
        setShown(past);
        setView("result");
      },
      run,
      clear: history.clear,
    },
  };
};

const RunnerProvider = ({ children }: { children: React.ReactNode }) => {
  const value = useRunnerState();
  return <RunnerContext value={value}>{children}</RunnerContext>;
};

export { RunnerProvider, useRunner };

import { announce } from "@ui-sdk/core";
import { createContext, use, useReducer } from "react";
import { useLab } from "@/lab/context";
import { firstSource } from "@/lab/elements/console/shared/examples";
import { readRequest } from "@/lab/elements/console/shared/request";
import type { Request } from "@/lab/elements/console/shared/request";
import { useRuns } from "@/lab/elements/console/shared/runs";
import type { Run } from "@/lab/elements/console/shared/runs";
import { initialState, problemOf, transition } from "@/lab/elements/console/runner/transitions";
import type { Output } from "@/lab/elements/console/runner/transitions";
import type { Mode } from "@/lab/lib/search";

interface RunnerState {
  mode: Mode;
  source: string;
  shown: Run | null;
  output: Output;
  problem: string;
  running: boolean;
  runs: Run[];
}

interface RunnerActions {
  setMode: (mode: Mode) => void;
  setSource: (source: string) => void;
  setOutput: (output: Output) => void;
  edit: (mode: Mode, source: string) => void;
  open: (run: Run) => void;
  replay: (run: Run) => Promise<void>;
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
  const { id, examples } = meta.experiment;
  const { mode } = lab;
  const history = useRuns(id);
  const [state, dispatch] = useReducer(
    transition,
    {
      act: firstSource(examples, "act"),
      query: firstSource(examples, "query"),
    },
    initialState,
  );
  const running = state.phase.status === "running";

  const setMode = (next: Mode) => {
    actions.setView({ mode: next });
  };

  const edit = (next: Mode, source: string) => {
    setMode(next);
    dispatch({ type: "edited", mode: next, source });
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

  const reject = (kind: Mode, problem: string) => {
    dispatch({ type: "rejected", mode: kind, problem });
  };

  const run = async (kind: Mode, source: string) => {
    if (running) {
      return;
    }
    let input: unknown;
    try {
      input = JSON.parse(source);
    } catch (error) {
      reject(kind, error instanceof Error ? error.message : "Not valid JSON.");
      return;
    }
    const checked = readRequest(kind, input);
    if ("problem" in checked) {
      reject(kind, checked.problem);
      return;
    }
    dispatch({ type: "started" });
    const at = Date.now();
    const start = performance.now();
    let done: Run;
    try {
      const outcome = await send(checked.request);
      done = {
        id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
        mode: kind,
        source,
        at,
        duration: Math.round(performance.now() - start),
        ...outcome,
      };
    } catch (error) {
      reject(kind, error instanceof Error ? error.message : "The bridge refused this input.");
      return;
    }
    dispatch({ type: "finished", run: done });
    history.add(done);
    announce([done.ok ? "ok" : "failed", done.count, done.error].filter(Boolean).join(", "));
  };

  return {
    state: {
      mode,
      source: state.drafts[mode],
      shown: state.shown,
      output: state.output,
      problem: problemOf(state, mode),
      running,
      runs: history.runs,
    },
    actions: {
      setMode,
      setSource: (source) => {
        dispatch({ type: "edited", mode, source });
      },
      setOutput: (output) => {
        dispatch({ type: "switched", output });
      },
      edit,
      open: (past) => {
        setMode(past.mode);
        dispatch({ type: "opened", run: past });
      },
      run,
      replay: async (past) => {
        if (running) {
          return;
        }
        edit(past.mode, past.source);
        await run(past.mode, past.source);
      },
      clear: history.clear,
    },
  };
};

const RunnerProvider = ({ children }: { children: React.ReactNode }) => {
  const value = useRunnerState();
  return <RunnerContext value={value}>{children}</RunnerContext>;
};

export { RunnerProvider, useRunner };

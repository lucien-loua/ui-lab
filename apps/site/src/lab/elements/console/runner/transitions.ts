import type { Run } from "@/lab/elements/console/shared/runs";
import type { Mode } from "@/lab/lib/search";

type Output = "result" | "history";

type Phase =
  | { status: "idle" }
  | { status: "running" }
  | { status: "rejected"; mode: Mode; problem: string };

interface RunnerState {
  drafts: Record<Mode, string>;
  phase: Phase;
  shown: Run | null;
  output: Output;
}

type RunnerEvent =
  | { type: "edited"; mode: Mode; source: string }
  | { type: "opened"; run: Run }
  | { type: "switched"; output: Output }
  | { type: "started" }
  | { type: "rejected"; mode: Mode; problem: string }
  | { type: "finished"; run: Run };

const idle: Phase = { status: "idle" };

const isOutput = (value: unknown): value is Output => value === "result" || value === "history";

const initialState = (drafts: Record<Mode, string>): RunnerState => ({
  drafts,
  phase: idle,
  shown: null,
  output: "result",
});

const edit = (state: RunnerState, mode: Mode, source: string): RunnerState => ({
  ...state,
  drafts: { ...state.drafts, [mode]: source },
  phase: state.phase.status === "rejected" && state.phase.mode === mode ? idle : state.phase,
});

const transition = (state: RunnerState, event: RunnerEvent): RunnerState => {
  switch (event.type) {
    case "edited": {
      return edit(state, event.mode, event.source);
    }
    case "opened": {
      const { mode, source } = event.run;
      return { ...edit(state, mode, source), shown: event.run, output: "result" };
    }
    case "switched": {
      return { ...state, output: event.output };
    }
    case "started": {
      return { ...state, phase: { status: "running" }, output: "result" };
    }
    case "rejected": {
      const { mode, problem } = event;
      return { ...state, phase: { status: "rejected", mode, problem } };
    }
    case "finished": {
      return { ...state, phase: idle, shown: event.run };
    }
    default: {
      return state;
    }
  }
};

const problemOf = (state: RunnerState, mode: Mode) =>
  state.phase.status === "rejected" && state.phase.mode === mode ? state.phase.problem : "";

export { initialState, isOutput, problemOf, transition };
export type { Output, RunnerEvent, RunnerState };

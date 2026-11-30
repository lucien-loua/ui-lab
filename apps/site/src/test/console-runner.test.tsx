import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { initialState, problemOf, transition } from "@/lab/elements/console/runner/transitions";
import { useRuns } from "@/lab/elements/console/shared/runs";
import type { Run } from "@/lab/elements/console/shared/runs";

const makeRun = (id: string): Run => ({
  id,
  mode: "act",
  source: `[${id}]`,
  at: 0,
  duration: 1,
  ok: true,
  count: "1/1 steps",
  result: null,
});

const start = initialState({ act: "[]", query: "{}" });

describe(transition, () => {
  it("shows a problem in the mode it belongs to, until the input changes", () => {
    const rejected = transition(start, { type: "rejected", mode: "act", problem: "Not JSON" });
    expect(problemOf(rejected, "act")).toBe("Not JSON");
    expect(problemOf(rejected, "query")).toBe("");
    const other = transition(rejected, { type: "edited", mode: "query", source: "{ }" });
    expect(problemOf(other, "act")).toBe("Not JSON");
    const fixed = transition(rejected, { type: "edited", mode: "act", source: "[ ]" });
    expect(problemOf(fixed, "act")).toBe("");
  });

  it("never shows a problem while it runs", () => {
    const rejected = transition(start, { type: "rejected", mode: "act", problem: "Not JSON" });
    const running = transition(rejected, { type: "started" });
    expect(problemOf(running, "act")).toBe("");
    expect(running.phase.status).toBe("running");
  });

  it("keeps running while the input changes", () => {
    const running = transition(start, { type: "started" });
    const edited = transition(running, { type: "edited", mode: "act", source: "[ ]" });
    expect(edited.phase.status).toBe("running");
  });

  it("comes back to the result when a run starts or a past one opens", () => {
    const history = transition(start, { type: "switched", output: "history" });
    expect(transition(history, { type: "started" }).output).toBe("result");
    const opened = transition(history, { type: "opened", run: makeRun("1") });
    expect([opened.output, opened.shown?.id, opened.drafts.act]).toStrictEqual([
      "result",
      "1",
      "[1]",
    ]);
  });

  it("shows the run it finished", () => {
    const running = transition(start, { type: "started" });
    const done = transition(running, { type: "finished", run: makeRun("1") });
    expect([done.phase.status, done.shown?.id]).toStrictEqual(["idle", "1"]);
  });
});

describe(useRuns, () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("keeps a history cleared while a run was going", () => {
    const { result } = renderHook(() => useRuns("cleared"));
    act(() => {
      result.current.add(makeRun("1"));
    });
    const atStart = result.current;
    act(() => {
      result.current.clear();
    });
    act(() => {
      atStart.add(makeRun("2"));
    });
    expect(result.current.runs.map((run) => run.id)).toStrictEqual(["2"]);
  });

  it("shows a new run when storage is full", () => {
    const { result } = renderHook(() => useRuns("full"));
    act(() => {
      result.current.add(makeRun("1"));
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    act(() => {
      result.current.add(makeRun("2"));
    });
    expect(result.current.runs.map((run) => run.id)).toStrictEqual(["2", "1"]);
  });
});

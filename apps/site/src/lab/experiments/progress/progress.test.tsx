import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { progress } from "@/lab/experiments/progress";
import { ProgressBench } from "@/lab/experiments/progress/progress.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lab/lib/wait";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const start = { ref: "Start export", action: "press" };
const bar = (label: string) => agent.snapshot().find((item) => item.label === label);
const waitFor = async (ms: number) => {
  await reactAct(async () => {
    await wait(ms);
  });
};

const bench = (settings: Settings = {}) =>
  render(
    <ProgressBench
      settings={settings}
      confirm={settings.confirm ? progress.confirm : undefined}
      onChange={() => true}
    />,
  );

describe("Progress, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is a progress with its value and limits, and nothing to do", () => {
    bench();
    const entry = bar("Exporting video");
    expect(entry?.component).toBe("progress");
    expect(entry?.actions).toStrictEqual([]);
    expect(entry).toStrictEqual(expect.objectContaining({ value: 0, min: 0, max: 100 }));
  });

  it("ends the step that starts the work before the bar moves, and reports no change in it", async () => {
    bench();
    const result = await act(start);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.steps[0]?.result).toBe('Pressed "Start export".');
    expect(Object.keys(result.steps[0] ?? {})).toStrictEqual(["step", "ref", "result"]);
    expect(result.values).toStrictEqual({});
    expect(bar("Exporting video")?.value).toBe(0);
  });

  it("shows the value rising on each read, until it is done", async () => {
    bench();
    await act(start);
    await waitFor(800);
    const during = bar("Exporting video")?.value;
    expect(typeof during === "number" && during > 0 && during < 100).toBe(true);
    await waitFor(2600);
    expect(bar("Exporting video")?.value).toBe(100);
    expect(bar("Start export")?.actions).toStrictEqual(["press"]);
  }, 10_000);

  it("disables the start button while it runs, so the agent has nothing to press", async () => {
    bench();
    await act(start);
    await waitFor(400);
    expect(bar("Start export")).toStrictEqual(
      expect.objectContaining({ actions: [], disabled: true }),
    );
  });

  it("has no setValue", async () => {
    bench();
    const result = await act({ ref: "Exporting video", action: "setValue", args: [50] });
    expect(result.error?.message).toBe("progress c1 takes no setValue now. It takes: nothing.");
  });

  it("checks its value with expect", async () => {
    bench();
    const right = await act({ ref: "Exporting video", action: "expect", args: [0] });
    expect(right).toStrictEqual(expect.objectContaining({ ok: true }));
    const wrong = await act({ ref: "Exporting video", action: "expect", args: [50] });
    expect(wrong.error?.message).toContain("is 0, not 50");
  });

  it("gives the raw value, and keeps the value label for screen readers", async () => {
    bench({ files: true });
    await act(start);
    await waitFor(700);
    const value = bar("Uploading files")?.value;
    expect(typeof value === "number" && value > 0).toBe(true);
    expect(bar("Uploading files")?.max).toBe(12);
    const text = screen.getByRole("progressbar").getAttribute("aria-valuetext");
    expect(text).toBe(`${String(value)} of 12 files`);
  });

  it("stays within its limits when the total changes halfway", async () => {
    const { rerender } = bench();
    await act(start);
    await waitFor(1100);
    rerender(<ProgressBench settings={{ files: true }} onChange={() => true} />);
    const entry = bar("Uploading files");
    expect(entry?.max).toBe(12);
    expect(Number(entry?.value)).toBeGreaterThan(0);
    expect(Number(entry?.value)).toBeLessThan(12);
  });

  it("reads null while the progress is unknown", async () => {
    bench({ indeterminate: true });
    await act(start);
    await waitFor(400);
    expect(bar("Exporting video")?.value).toBeNull();
  });

  it("generates code that knows when the work ends from its value alone", () => {
    const code = progress.code({});
    expect(code).toContain("const running = started && value < total;");
    expect(code).not.toContain("setRunning");
  });

  it("waits for a person before the export starts", async () => {
    bench({ confirm: true });
    const unasked = await act(start);
    expect(asked).toContain(progress.confirm);
    expect(unasked.ok).toBe(false);
    approve = true;
    const approved = await act(start);
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
  });
});

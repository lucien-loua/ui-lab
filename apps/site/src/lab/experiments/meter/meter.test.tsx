import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { meter } from "@/lab/experiments/meter";
import { MeterBench } from "@/lab/experiments/meter/meter.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Storage used";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const add = { ref: "Add 10 GB", action: "press" };
const bar = () => agent.snapshot().find((item) => item.label === ref);

const bench = (settings: Settings = {}) =>
  render(
    <MeterBench
      settings={settings}
      confirm={settings.confirm ? meter.confirm : undefined}
      onChange={() => true}
    />,
  );

describe("Meter, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is a meter with its value and limits, and nothing to do", () => {
    bench();
    expect(bar()?.component).toBe("meter");
    expect(bar()?.actions).toStrictEqual([]);
    expect(bar()).toStrictEqual(expect.objectContaining({ value: 68, min: 0, max: 100 }));
  });

  it("moves with a press, and the step that moved it reports no change", async () => {
    bench();
    const result = await act(add);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.steps[0]?.result).toBe('Pressed "Add 10 GB".');
    expect(Object.keys(result.steps[0] ?? {})).toStrictEqual(["step", "ref", "result"]);
    expect(result.values).toStrictEqual({});
    expect(bar()?.value).toBe(78);
  });

  it("reads the new value on the next read, up and down", async () => {
    bench();
    await act(add, add);
    expect(bar()?.value).toBe(88);
    await act({ ref: "Free 10 GB", action: "press" });
    expect(bar()?.value).toBe(78);
  });

  it("has no setValue", async () => {
    bench();
    const result = await act({ ref, action: "setValue", args: [10] });
    expect(result.error?.message).toBe("meter c1 takes no setValue now. It takes: nothing.");
  });

  it("checks its value with expect", async () => {
    bench();
    const right = await act({ ref, action: "expect", args: [68] });
    expect(right).toStrictEqual(expect.objectContaining({ ok: true }));
    const wrong = await act({ ref, action: "expect", args: [10] });
    expect(wrong.error?.message).toContain("is 68, not 10");
  });

  it("reads a value above the maximum as given, while the page shows the maximum", async () => {
    bench({ overflow: true });
    expect(bar()?.value).toBe(120);
    const element = screen.getByRole("meter");
    expect(element.getAttribute("aria-valuenow")).toBe("100");
    await act(add);
    expect(bar()?.value).toBe(130);
    expect(element.getAttribute("aria-valuetext")).toBe("100%");
  });

  it("gives the raw number, not the unit or the text a screen reader hears", () => {
    bench({ unit: true, label: true });
    expect(bar()?.value).toBe(68);
    const element = screen.getByRole("meter");
    expect(element.getAttribute("aria-valuetext")).toBe("68 GB used of 100 GB");
    expect(element.querySelector("[data-slot=meter-value]")?.textContent).toBe("68 GB");
  });

  it("waits for a person before the meter moves", async () => {
    bench({ confirm: true });
    const unasked = await act(add);
    expect(asked).toContain(meter.confirm);
    expect({ ok: unasked.ok, value: bar()?.value }).toStrictEqual({ ok: false, value: 68 });
    approve = true;
    const approved = await act(add);
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(bar()?.value).toBe(78);
  });
});

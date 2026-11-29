import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { numberInput } from "@/lab/experiments/number-input";
import { NumberInputBench } from "@/lab/experiments/number-input/number-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const set = (value: unknown) => ({ steps: [{ ref: "Seats", action: "setValue", args: [value] }] });
const step = (action: string) => ({ steps: [{ ref: "Seats", action }] });

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <div data-agent-confirm={settings.confirm ? "Changes the seats" : undefined}>
      <NumberInputBench
        settings={settings}
        onChange={(details) => {
          source.push(details.source);
          if (!settings.cancel) return true;
          details.cancel();
          return false;
        }}
      />
    </div>,
  );
}

const shown = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Seats" }).value;

describe("Number Input, as an agent sees it", () => {
  test("is one component with its bounds and step", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => [entry.label, entry.actions])).toEqual([
      ["Seats", ["setValue", "increment", "decrement"]],
    ]);
    expect([entries[0].value, entries[0].min, entries[0].max, entries[0].step]).toEqual([
      5, 1, 20, 1,
    ]);
  });

  test("sets a number in range, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(12));
    expect(result.ok, result.error?.message).toBe(true);
    expect(shown()).toBe("12");
    expect(source).toEqual(["agent"]);
  });

  test.each([25, 0])("refuses %s outside the range and changes nothing", async (value) => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(value));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain(`takes a number from 1 to 20, not ${value}.`);
    expect(shown()).toBe("5");
    expect(source).toEqual([]);
  });

  test("reads the number at the start of a text", async () => {
    bench();
    expect((await agent.act(set("9 days"))).ok).toBe(true);
    expect(shown()).toBe("9");
  });

  test.each(["1,499.5", "abc"])("refuses %s, naming the component by its ref", async (value) => {
    bench();
    const result = await agent.act(set(value));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toMatch(/^number-input c\d+ takes a number\.$/);
    expect(shown()).toBe("5");
  });

  test("fails a number between steps, yet moves to the nearest step", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(7.5));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("took 8, not 7.5");
    expect(shown()).toBe("8");
    expect(source).toEqual(["agent"]);
  });

  test("counts steps from min", async () => {
    bench({ step: true });
    expect((await agent.act(set(10))).error?.message).toContain("took 11, not 10");
    expect(shown()).toBe("11");
  });

  test.each([
    ["increment", "6"],
    ["decrement", "4"],
  ])("%s steps once", async (action, value) => {
    bench();
    expect((await agent.act(step(action))).ok).toBe(true);
    expect(shown()).toBe(value);
  });

  test("an increment at the maximum succeeds and changes nothing", async () => {
    bench();
    await agent.act(set(20));
    const result = await agent.act(step("increment"));
    expect(result.ok).toBe(true);
    expect(result.steps[0].changes ?? []).toEqual([]);
    expect(shown()).toBe("20");
  });

  test("null empties it", async () => {
    bench();
    expect((await agent.act(set(null))).ok).toBe(true);
    expect(shown()).toBe("");
  });

  test("takes any number without bounds", async () => {
    bench({ unbounded: true });
    expect((await agent.act(set(250))).ok).toBe(true);
    expect(shown()).toBe("250");
  });

  test.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    for (const request of [set(12), step("increment")]) {
      const result = await agent.act(request);
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("It takes: nothing.");
    }
    expect(shown()).toBe("5");
  });

  test("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    expect((await agent.act(set(12))).ok).toBe(false);
    expect(shown()).toBe("5");
  });

  test("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await agent.act(set(12))).ok).toBe(false);
    approve = true;
    expect((await agent.act(set(12))).ok).toBe(true);
  });

  test("every console example names this component", () => {
    for (const example of numberInput.examples) {
      if ("steps" in example)
        expect(example.steps.every((item) => item.ref === "Seats")).toBe(true);
    }
  });
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(numberInput.code({})).toContain("max={20}");
    expect(numberInput.code({ unbounded: true })).not.toContain("max=");
    const code = numberInput.code({ step: true, readOnly: true, cancel: true });
    for (const text of ["step={5}", "readOnly", "details.cancel()"]) expect(code).toContain(text);
  });
});

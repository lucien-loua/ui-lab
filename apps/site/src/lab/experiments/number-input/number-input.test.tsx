import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { numberInput } from "@/lab/experiments/number-input";
import { NumberInputBench } from "@/lab/experiments/number-input/number-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const set = (value: unknown) => ({ steps: [{ ref: "Seats", action: "setValue", args: [value] }] });
const step = (action: string) => ({ steps: [{ ref: "Seats", action }] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <NumberInputBench
      settings={settings}
      confirm={settings.confirm ? "Changes the seats" : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const shown = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Seats" }).value;

describe("Number Input, as an agent sees it", () => {
  it("is one component with its bounds and step", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => [entry.label, entry.actions])).toStrictEqual([
      ["Seats", ["setValue", "increment", "decrement"]],
    ]);
    expect([entries[0].value, entries[0].min, entries[0].max, entries[0].step]).toStrictEqual([
      5, 1, 20, 1,
    ]);
  });

  it("sets a number in range, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(12));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(shown()).toBe("12");
    expect(source).toStrictEqual(["agent"]);
  });

  it.each([25, 0])("refuses %s outside the range and changes nothing", async (value) => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(value));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain(`takes a number from 1 to 20, not ${value}.`);
    expect(shown()).toBe("5");
    expect(source).toStrictEqual([]);
  });

  it("reads the number at the start of a text", async () => {
    bench();
    await expect(agent.act(set("9 days"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(shown()).toBe("9");
  });

  it.each(["1,499.5", "abc"])("refuses %s, naming the component by its ref", async (value) => {
    bench();
    const result = await agent.act(set(value));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toMatch(/^number-input c\d+ takes a number\.$/u);
    expect(shown()).toBe("5");
  });

  it("fails a number between steps, yet moves to the nearest step", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set(7.5));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("took 8, not 7.5");
    expect(shown()).toBe("8");
    expect(source).toStrictEqual(["agent"]);
  });

  it("counts steps from min", async () => {
    bench({ step: true });
    const refused = await agent.act(set(10));
    expect(refused.error?.message).toContain("took 11, not 10");
    expect(shown()).toBe("11");
  });

  it.each([
    ["increment", "6"],
    ["decrement", "4"],
  ])("%s steps once", async (action, value) => {
    bench();
    await expect(agent.act(step(action))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(shown()).toBe(value);
  });

  it("fails an increment at the maximum", async () => {
    bench();
    await agent.act(set(20));
    const result = await agent.act(step("increment"));
    expect(result.error?.message).toContain("changed nothing");
    expect(shown()).toBe("20");
  });

  it("null empties it", async () => {
    bench();
    await expect(agent.act(set(null))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(shown()).toBe("");
  });

  it("takes any number without bounds", async () => {
    bench({ unbounded: true });
    await expect(agent.act(set(250))).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(shown()).toBe("250");
  });

  it.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const typed = await agent.act(set(12));
    const stepped = await agent.act(step("increment"));
    expect([typed.ok, stepped.ok]).toStrictEqual([false, false]);
    expect(typed.error?.message).toContain("It takes: nothing.");
    expect(stepped.error?.message).toContain("It takes: nothing.");
    expect(shown()).toBe("5");
  });

  it("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    await expect(agent.act(set(12))).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(shown()).toBe("5");
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(agent.act(set(12))).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(agent.act(set(12))).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("every console example names this component", () => {
    const steps = numberInput.examples.flatMap((example) =>
      "steps" in example ? example.steps : [],
    );
    expect(steps.filter((item) => item.ref !== "Seats")).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(numberInput.code({})).toContain("max={20}");
    expect(numberInput.code({ unbounded: true })).not.toContain("max=");
    const code = numberInput.code({ step: true, readOnly: true, cancel: true });
    for (const text of ["step={5}", "readOnly", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});

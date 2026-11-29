import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { slider } from "@/lab/experiments/slider";
import { SliderBench } from "@/lab/experiments/slider/slider.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const set = (ref: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref, action: "setValue", args }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <SliderBench
      settings={settings}
      confirm={settings.confirm ? "Changes the budget" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const thumb = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name }).value;
const values = () => ["Volume", "Lowest price", "Highest price"].map(thumb);
const saved = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last save" }).value;
const start = ["50", "200", "600"];

describe("Slider, as an agent sees it", () => {
  test("lists each slider with its bounds, not its thumbs", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.component === "slider");
    expect(entries.map((entry) => [entry.label, entry.actions, entry.value])).toEqual([
      ["Volume", ["setValue"], 50],
      ["Budget", ["setValue"], [200, 600]],
    ]);
    expect([entries[1].min, entries[1].max, entries[1].step]).toEqual([0, 1000, 10]);
  });

  test("sets a value and commits it after the step, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set("Volume", 70)).ok).toBe(true);
    expect(saved()).toBe("Nothing yet");
    await waitFor(() => expect(saved()).toBe("Volume 70"));
    expect(sources).toEqual(["agent"]);
  });

  test.each([[[300, 800]], [[800, 300]]])("sets a range from %j, sorted", async (range) => {
    bench();
    expect((await set("Budget", range)).ok).toBe(true);
    expect(values()).toEqual(["50", "300", "800"]);
    await waitFor(() => expect(saved()).toBe("Budget 300 to 800"));
  });

  test("refuses a number outside the bounds", async () => {
    bench();
    expect((await set("Volume", 150)).error?.message).toContain("from 0 to 100, not 150");
    expect(values()).toEqual(start);
  });

  test("moves to the nearest step and says so", async () => {
    bench({ step: true });
    expect((await set("Volume", 73)).error?.message).toContain("took 70, not 73");
    expect(thumb("Volume")).toBe("70");
  });

  test("keeps the thumbs apart", async () => {
    bench();
    expect((await set("Budget", [300, 310])).ok).toBe(false);
    expect(values()).toEqual(["50", "260", "310"]);
  });

  test.each([[300], [[300]], [[100, 300, 500]], [["a", "b"]], [["$300", "$800"]]])(
    "refuses %j for a range and changes nothing",
    async (range) => {
      const sources: string[] = [];
      bench({}, sources);
      expect((await set("Budget", range)).ok).toBe(false);
      expect(values()).toEqual(start);
      expect(saved()).toBe("Nothing yet");
      expect(sources).toEqual([]);
    },
  );

  test("keeps an object from a single slider's app, though the step succeeds", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await set("Volume", {})).ok).toBe(true);
    expect(values()).toEqual(start);
    expect(sources).toEqual([]);
  });

  test.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await set("Volume", 70)).error?.message).toContain("It takes: nothing.");
  });

  test("keeps its value and saves nothing when the app cancels", async () => {
    bench({ cancel: true });
    expect((await set("Volume", 70)).ok).toBe(false);
    expect(values()).toEqual(start);
    expect(saved()).toBe("Nothing yet");
  });

  test("waits for a person on the marked slider only", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await set("Budget", [300, 800])).ok).toBe(false);
    expect((await set("Volume", 70)).ok).toBe(true);
    approve = true;
    expect((await set("Budget", [300, 800])).ok).toBe(true);
  });

  test("a person's arrow key moves a thumb", () => {
    bench();
    fireEvent.keyDown(screen.getByRole("slider", { name: "Volume" }), { key: "ArrowRight" });
    expect(thumb("Volume")).toBe("51");
  });

  test.each(slider.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(
        ["Set the volume", "Set a range"].includes(example.label),
      );
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(slider.code({})).not.toContain("readOnly\n");
    const code = slider.code({
      step: true,
      disabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"])
      expect(code).toContain(text);
  });
});

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { slider } from "@/lab/experiments/slider";
import { SliderBench } from "@/lab/experiments/slider/slider.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const set = async (ref: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref, action: "setValue", args }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <SliderBench
      settings={settings}
      confirm={settings.confirm ? "Changes the budget" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );

const thumb = (name: string) => screen.getByRole<HTMLInputElement>("slider", { name }).value;
const values = () => ["Volume", "Lowest price", "Highest price"].map(thumb);
const saved = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Last save" }).value;
const start = ["50", "200", "600"];

describe("Slider, as an agent sees it", () => {
  it("lists each slider with its bounds, not its thumbs", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.component === "slider");
    expect(entries.map((entry) => [entry.label, entry.actions, entry.value])).toStrictEqual([
      ["Volume", ["setValue"], 50],
      ["Budget", ["setValue"], [200, 600]],
    ]);
    expect([entries[1].min, entries[1].max, entries[1].step]).toStrictEqual([0, 1000, 10]);
  });

  it("sets a value and commits it after the step, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set("Volume", 70)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(saved()).toBe("Nothing yet");
    await waitFor(() => {
      expect(saved()).toBe("Volume 70");
    });
    expect(sources).toStrictEqual(["agent"]);
  });

  it.each([[[300, 800]], [[800, 300]]])("sets a range from %j, sorted", async (range) => {
    bench();
    await expect(set("Budget", range)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(values()).toStrictEqual(["50", "300", "800"]);
    await waitFor(() => {
      expect(saved()).toBe("Budget 300 to 800");
    });
  });

  it("refuses a number outside the bounds", async () => {
    bench();
    const refused = await set("Volume", 150);
    expect(refused.error?.message).toContain("from 0 to 100, not 150");
    expect(values()).toStrictEqual(start);
  });

  it("moves to the nearest step and says so", async () => {
    bench({ step: true });
    const refused = await set("Volume", 73);
    expect(refused.error?.message).toContain("took 70, not 73");
    expect(thumb("Volume")).toBe("70");
  });

  it("keeps the thumbs apart", async () => {
    bench();
    await expect(set("Budget", [300, 310])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(values()).toStrictEqual(["50", "260", "310"]);
  });

  it.each([[300], [[300]], [[100, 300, 500]], [["a", "b"]], [["$300", "$800"]]])(
    "refuses %j for a range and changes nothing",
    async (range) => {
      const sources: string[] = [];
      bench({}, sources);
      await expect(set("Budget", range)).resolves.toStrictEqual(
        expect.objectContaining({ ok: false }),
      );
      expect(values()).toStrictEqual(start);
      expect(saved()).toBe("Nothing yet");
      expect(sources).toStrictEqual([]);
    },
  );

  it("keeps an object from a single slider's app, though the step succeeds", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(set("Volume", {})).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(values()).toStrictEqual(start);
    expect(sources).toStrictEqual([]);
  });

  it.each(["disabled", "readOnly"])("takes no action while %s", async (setting) => {
    bench({ [setting]: true });
    const refused = await set("Volume", 70);
    expect(refused.error?.message).toContain("It takes: nothing.");
  });

  it("keeps its value and saves nothing when the app cancels", async () => {
    bench({ cancel: true });
    await expect(set("Volume", 70)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(values()).toStrictEqual(start);
    expect(saved()).toBe("Nothing yet");
  });

  it("waits for a person on the marked slider only", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(set("Budget", [300, 800])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    await expect(set("Volume", 70)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    approve = true;
    await expect(set("Budget", [300, 800])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("a person's arrow key moves a thumb", () => {
    bench();
    fireEvent.keyDown(screen.getByRole("slider", { name: "Volume" }), { key: "ArrowRight" });
    expect(thumb("Volume")).toBe("51");
  });

  it.each(slider.examples.filter((example) => "steps" in example))(
    "the $label example runs on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(
        expect.objectContaining({ ok: ["Set the volume", "Set a range"].includes(example.label) }),
      );
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(slider.code({})).not.toContain("readOnly\n");
    const code = slider.code({
      step: true,
      disabled: true,
      readOnly: true,
      confirm: true,
      cancel: true,
    });
    for (const text of ["disabled", "readOnly", "data-agent-confirm", "details.cancel()"]) {
      expect(code).toContain(text);
    }
  });
});

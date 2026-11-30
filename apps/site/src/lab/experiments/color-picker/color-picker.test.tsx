import { render, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { colorPicker } from "@/lab/experiments/color-picker";
import { ColorPickerBench } from "@/lab/experiments/color-picker/color-picker.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const set = (value: string) => ({
  steps: [{ ref: "Accent color", action: "setValue", args: [value] }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <ColorPickerBench
      settings={settings}
      confirm={settings.confirm ? colorPicker.confirm : undefined}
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

const picker = () => agent.snapshot().find((entry) => entry.component === "color-picker");

describe("Color Picker, as an agent sees it", () => {
  afterEach(() => {
    approve = false;
    asked.length = 0;
  });

  it("is one component with setValue, beside a popover named by the color it shows", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => `${entry.component} ${entry.label}`)).toStrictEqual([
      "popover blue #0ea5e9",
      "color-picker Accent color",
    ]);
    expect(picker()).toMatchObject({ actions: ["setValue"], value: "#0ea5e9" });
    expect(picker()?.items).toBeUndefined();
  });

  it("shows the Format select beside the picker when inline", () => {
    bench({ inline: true });
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => `${entry.component} ${entry.label}`).toSorted()).toStrictEqual([
      "color-picker Accent color",
      "select Format",
    ]);
  });

  it("takes any CSS color and writes it in the picker's format", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set("rebeccapurple"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(picker()?.value).toBe("#663399");
    expect(source).toStrictEqual(["agent"]);
  });

  it("rewrites the color when the agent opens the popover by its kind and switches Format", async () => {
    bench();
    const step = colorPicker.examples.find((item) => item.label === "Switch to OKLCH");
    if (!step || !("steps" in step)) {
      throw new Error("No Switch to OKLCH example");
    }
    const result = await agent.act({ steps: step.steps });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(picker()?.value).toMatch(/^oklch\(/u);
    });
  });

  it("keeps an OKLCH color in OKLCH when the agent switches Format first", async () => {
    bench();
    const step = colorPicker.examples.find((item) => item.label === "Set an OKLCH color");
    if (!step || !("steps" in step)) {
      throw new Error("No Set an OKLCH color example");
    }
    const result = await agent.act({ steps: step.steps });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await waitFor(() => {
      expect(picker()?.value).toMatch(/^oklch\(0\.7 0\.15 150\)$/u);
    });
  });

  it("fails on text that isn't a color, and keeps the color", async () => {
    bench();
    const result = await agent.act(set("brand blue"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(picker()?.value).toBe("#0ea5e9");
  });

  it("takes a translucent color even without an alpha slider", async () => {
    bench();
    const result = await agent.act(set("rgb(14 165 233 / 50%)"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(picker()?.value).toBe("#0ea5e980");
  });

  it.fails("takes the color it already has, written another way", async () => {
    bench();
    await agent.act(set("rebeccapurple"));
    const result = await agent.act(set("rebeccapurple"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it.each([["disabled"], ["readOnly"]])("takes no action when %s", async (key) => {
    bench({ [key]: true });
    expect(picker()?.actions).toStrictEqual([]);
    const result = await agent.act(set("#22c55e"));
    expect(result.ok).toBe(false);
  });

  it("keeps its color when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await agent.act(set("#22c55e"));
    expect(result.ok).toBe(false);
    expect(picker()?.value).toBe("#0ea5e9");
  });

  it("asks before each step under data-agent-confirm", async () => {
    bench({ confirm: true });
    let result = await agent.act(set("#22c55e"));
    expect(asked).toContain(colorPicker.confirm);
    expect(result.ok).toBe(false);
    approve = true;
    result = await agent.act(set("#22c55e"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
  });
});

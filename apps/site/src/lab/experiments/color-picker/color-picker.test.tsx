import { render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { colorPicker } from "@/lab/experiments/color-picker";
import { ColorPickerBench } from "@/lab/experiments/color-picker/color-picker.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return !step.confirm || approve;
  },
});

const set = (value: string) => ({
  steps: [{ ref: "Accent color", action: "setValue", args: [value] }],
});

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <div data-agent-confirm={settings.confirm ? colorPicker.confirm : undefined}>
      <ColorPickerBench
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

const picker = () => agent.snapshot().find((entry) => entry.component === "color-picker");

afterEach(() => {
  approve = false;
  asked.length = 0;
});

describe("Color Picker, as an agent sees it", () => {
  test("is one component with setValue, beside a popover named by the color it shows", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => `${entry.component} ${entry.label}`)).toEqual([
      "popover blue #0ea5e9",
      "color-picker Accent color",
    ]);
    expect(picker()).toMatchObject({ actions: ["setValue"], value: "#0ea5e9" });
    expect(picker()?.items).toBeUndefined();
  });

  test("shows the Format select beside the picker when inline", () => {
    bench({ inline: true });
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => `${entry.component} ${entry.label}`).sort()).toEqual([
      "color-picker Accent color",
      "select Format",
    ]);
  });

  test("takes any CSS color and writes it in the picker's format", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(set("rebeccapurple"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(picker()?.value).toBe("#663399");
    expect(source).toEqual(["agent"]);
  });

  test("rewrites the color when the agent opens the popover by its kind and switches Format", async () => {
    bench();
    const step = colorPicker.examples.find((item) => item.label === "Switch to OKLCH");
    if (!step || !("steps" in step)) throw new Error("No Switch to OKLCH example");
    const result = await agent.act({ steps: step.steps });
    expect(result.ok, result.error?.message).toBe(true);
    expect(picker()?.value).toMatch(/^oklch\(/);
  });

  test("fails on text that isn't a color, and keeps the color", async () => {
    bench();
    const result = await agent.act(set("brand blue"));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("didn't take");
    expect(picker()?.value).toBe("#0ea5e9");
  });

  test("takes a translucent color even without an alpha slider", async () => {
    bench();
    const result = await agent.act(set("rgb(14 165 233 / 50%)"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(picker()?.value).toBe("#0ea5e980");
  });

  test.fails("takes the color it already has, written another way", async () => {
    // ui-sdk compares the text it was given with the value, so "rebeccapurple" fails at #663399.
    bench();
    await agent.act(set("rebeccapurple"));
    const result = await agent.act(set("rebeccapurple"));
    expect(result.ok, result.error?.message).toBe(true);
  });

  test.each([["disabled"], ["readOnly"]])("takes no action when %s", async (key) => {
    bench({ [key]: true });
    expect(picker()?.actions).toEqual([]);
    const result = await agent.act(set("#22c55e"));
    expect(result.ok).toBe(false);
  });

  test("keeps its color when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    const result = await agent.act(set("#22c55e"));
    expect(result.ok).toBe(false);
    expect(picker()?.value).toBe("#0ea5e9");
  });

  test("asks before each step under data-agent-confirm", async () => {
    bench({ confirm: true });
    let result = await agent.act(set("#22c55e"));
    expect(asked).toContain(colorPicker.confirm);
    expect(result.ok).toBe(false);
    approve = true;
    result = await agent.act(set("#22c55e"));
    expect(result.ok, result.error?.message).toBe(true);
  });
});

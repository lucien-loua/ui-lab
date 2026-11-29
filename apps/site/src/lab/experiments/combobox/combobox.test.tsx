import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { combobox } from "@/lab/experiments/combobox";
import { ComboboxBench } from "@/lab/experiments/combobox/combobox.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const choose = (value: string) => ({
  steps: [{ ref: "Framework", action: "setValue", args: [value] }],
});

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <div data-agent-confirm={settings.confirm ? combobox.confirm : undefined}>
      <ComboboxBench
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

const input = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Framework" });

describe("Combobox, as an agent sees it", () => {
  test("is listed once, under its label", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => entry.label)).toEqual(["Framework"]);
  });

  test("chooses an option by its label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(choose("Remix"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(input().value).toBe("Remix");
    expect(source).toEqual(["agent"]);
  });

  test.each(["Qwik", "Gatsby"])("refuses %s", async (value) => {
    bench();
    expect((await agent.act(choose(value))).ok).toBe(false);
    expect(input().value).toBe("");
  });

  test.each(["disabled", "readOnly"])("changes nothing while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await agent.act(choose("Remix"))).ok).toBe(false);
    expect(input().value).toBe("");
  });

  test("shows each choice as a chip with multiple", async () => {
    bench({ multiple: true });
    const result = await agent.act(choose("Remix"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(screen.getByRole("button", { name: "Remove Remix" })).toBeTruthy();
  });

  test("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    expect((await agent.act(choose("Remix"))).ok).toBe(false);
    expect(input().value).toBe("");
  });

  test("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await agent.act(choose("Remix"))).ok).toBe(false);
    approve = true;
    expect((await agent.act(choose("Remix"))).ok).toBe(true);
  });

  test("every console example names this component", () => {
    for (const example of combobox.examples) {
      if ("steps" in example) {
        expect(example.steps.every((step) => step.ref === "Framework")).toBe(true);
      }
    }
  });
});

describe("generated code", () => {
  test("spaces the label from the field", () => {
    expect(combobox.code({})).toContain('<div className="flex w-64 flex-col gap-2">');
  });

  test("follows the settings", () => {
    expect(combobox.code({})).not.toContain("ComboboxChips");
    const code = combobox.code({ multiple: true, clear: true, custom: true, confirm: true });
    for (const text of ["ComboboxChips", "ComboboxClear", "allowCustomValue", "data-agent-confirm"])
      expect(code).toContain(text);
  });
});

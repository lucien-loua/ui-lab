import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { combobox } from "@/lab/experiments/combobox";
import { ComboboxBench } from "@/lab/experiments/combobox/combobox.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const choose = (value: string) => ({
  steps: [{ ref: "Framework", action: "setValue", args: [value] }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <ComboboxBench
      settings={settings}
      confirm={settings.confirm ? combobox.confirm : undefined}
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

const input = () => screen.getByRole<HTMLInputElement>("combobox", { name: "Framework" });

const runExample = async (label: string) => {
  const found = combobox.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) {
    throw new Error(`No act() example "${label}"`);
  }
  bench(found.settings);
  return await agent.act({ steps: found.steps });
};
const chosen = () => agent.snapshot().find((item) => item.component === "combobox")?.value;

describe("Combobox, as an agent sees it", () => {
  it("is listed once, under its label", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => entry.label)).toStrictEqual(["Framework"]);
  });

  it("chooses an option by its label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(choose("Remix"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("Remix");
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["Qwik", "Gatsby"])("refuses %s", async (value) => {
    bench();
    await expect(agent.act(choose(value))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(input().value).toBe("");
  });

  it.each(["disabled", "readOnly"])("changes nothing while %s", async (setting) => {
    bench({ [setting]: true });
    await expect(agent.act(choose("Remix"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(input().value).toBe("");
  });

  it("shows each choice as a chip with multiple", async () => {
    bench({ multiple: true });
    const result = await agent.act(choose("Remix"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(screen.getByRole("button", { name: "Remove Remix" })).toBeTruthy();
  });

  it("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    await expect(agent.act(choose("Remix"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(input().value).toBe("");
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(agent.act(choose("Remix"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(agent.act(choose("Remix"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("searching then choosing leaves no filter behind", async () => {
    bench();
    const found = combobox.examples.find((item) => item.label === "Search, then choose");
    if (!found || !("steps" in found)) {
      throw new Error("No act() example");
    }
    const result = await agent.act({ steps: found.steps });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(input().value).toBe("Next.js");
    await expect(agent.act(choose("Remix"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("with multiple, takes a list, refuses an unknown label and clears", async () => {
    const { ok: okChosen } = await runExample("Choose two");
    expect({ ok: okChosen, value: chosen() }).toStrictEqual({
      ok: true,
      value: ["astro", "remix"],
    });
    cleanup();
    const { ok: okUnknown } = await runExample("Unknown in the list");
    expect({ ok: okUnknown, value: chosen() }).toStrictEqual({ ok: false, value: [] });
    cleanup();
    const { ok: okCleared } = await runExample("Clear the choices");
    expect({ ok: okCleared, value: chosen() }).toStrictEqual({ ok: true, value: [] });
  });

  it("every console example names this component", () => {
    const steps = combobox.examples.flatMap((example) => ("steps" in example ? example.steps : []));
    expect(steps.filter((step) => step.ref !== "Framework")).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("spaces the label from the field", () => {
    expect(combobox.code({})).toContain('<div className="flex w-64 flex-col gap-2">');
  });

  it("follows the settings", () => {
    expect(combobox.code({})).not.toContain("ComboboxChips");
    const code = combobox.code({ multiple: true, clear: true, custom: true, confirm: true });
    for (const text of [
      "ComboboxChips",
      "ComboboxClear",
      "allowCustomValue",
      "data-agent-confirm",
    ]) {
      expect(code).toContain(text);
    }
  });
});

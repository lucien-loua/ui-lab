import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { select } from "@/lab/experiments/select";
import { SelectBench } from "@/lab/experiments/select/select.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({ allow: (step) => !step.confirm || approve });

const choose = (value: string) => ({
  steps: [{ ref: "Role", action: "setValue", args: [value] }],
});

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <SelectBench
      settings={settings}
      confirm={settings.confirm ? "Changes the role" : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const trigger = () => screen.getByRole("combobox", { name: "Role" });

describe("Select, as an agent sees it", () => {
  test("every component has a name", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    expect(entries.map((entry) => entry.label)).toEqual(["Role"]);
  });

  test("chooses an option by its label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(choose("Admin"));
    expect(result.ok, result.error?.message).toBe(true);
    expect(trigger().textContent).toContain("Admin");
    expect(source).toEqual(["agent"]);
  });

  test.each(["Guest", "Owner"])("refuses %s", async (value) => {
    bench();
    expect((await agent.act(choose(value))).ok).toBe(false);
    expect(trigger().textContent).toContain("Select a role");
  });

  test.each(["disabled", "readOnly"])("changes nothing while %s", async (setting) => {
    bench({ [setting]: true });
    expect((await agent.act(choose("Admin"))).ok).toBe(false);
    expect(trigger().textContent).toContain("Select a role");
  });

  test("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    expect((await agent.act(choose("Admin"))).ok).toBe(false);
    expect(trigger().textContent).toContain("Select a role");
  });

  test("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    expect((await agent.act(choose("Admin"))).ok).toBe(false);
    approve = true;
    expect((await agent.act(choose("Admin"))).ok).toBe(true);
  });

  test("an example turns on the settings it needs and then works from a fresh bench", async () => {
    const list = select.examples.find((item) => item.label === "List its options");
    bench(list?.settings);
    const found = await agent.query({ within: "Role" });
    const [entry] = found as Exclude<typeof found, { error: string }>;
    expect(entry.items?.map((item) => item.label)).toEqual(["Viewer", "Editor", "Admin", "Owner"]);
  });

  test("with multiple, takes a list, replaces it with one label and refuses a disabled option", async () => {
    const steps = (label: string) => {
      const found = select.examples.find((item) => item.label === label);
      if (!found || !("steps" in found)) throw new Error(`No act() example "${label}"`);
      bench(found.settings);
      return agent.act({ steps: found.steps });
    };
    const value = () => agent.snapshot().find((item) => item.component === "select")?.value;
    expect((await steps("Choose two")).ok).toBe(true);
    expect(value()).toEqual(["viewer", "editor"]);
    cleanup();
    expect((await steps("Replace with one")).ok).toBe(true);
    expect(value()).toEqual(["admin"]);
    cleanup();
    expect((await steps("Disabled in the list")).ok).toBe(false);
    expect(value()).toEqual([]);
    cleanup();
    expect((await steps("Clear the choices")).ok).toBe(true);
    expect(value()).toEqual([]);
  });

  test("every console example names this component", () => {
    for (const example of select.examples) {
      if ("steps" in example) {
        expect(example.steps.every((step) => step.ref === "Role")).toBe(true);
      }
    }
  });
});

describe("generated code", () => {
  test("spaces the label from the field", () => {
    expect(select.code({})).toContain('<div className="flex w-64 flex-col gap-2">');
  });

  test("follows the settings", () => {
    expect(select.code({})).not.toContain("multiple");
    const code = select.code({ multiple: true, confirm: true, cancel: true, align: true });
    for (const text of [
      "multiple",
      "data-agent-confirm",
      "details.cancel()",
      "alignItemWithTrigger",
    ])
      expect(code).toContain(text);
  });
});

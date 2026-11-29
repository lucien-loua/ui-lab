import { render, screen } from "@testing-library/react";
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
    <div data-agent-confirm={settings.confirm ? "Changes the role" : undefined}>
      <SelectBench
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

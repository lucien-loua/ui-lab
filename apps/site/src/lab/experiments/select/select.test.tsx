import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { select } from "@/lab/experiments/select";
import { SelectBench } from "@/lab/experiments/select/select.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const choose = (value: string) => ({
  steps: [{ ref: "Role", action: "setValue", args: [value] }],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <SelectBench
      settings={settings}
      confirm={settings.confirm ? "Changes the role" : undefined}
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

const trigger = () => screen.getByRole("combobox", { name: "Role" });

const runExample = async (label: string) => {
  const found = select.examples.find((item) => item.label === label);
  if (!found || !("steps" in found)) {
    throw new Error(`No act() example "${label}"`);
  }
  bench(found.settings);
  return await agent.act({ steps: found.steps });
};
const chosen = () => agent.snapshot().find((item) => item.component === "select")?.value;

describe("Select, as an agent sees it", () => {
  it("every component has a name", () => {
    bench();
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    expect(entries.map((entry) => entry.label)).toStrictEqual(["Role"]);
  });

  it("chooses an option by its label, as the agent", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(choose("Admin"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(trigger().textContent).toContain("Admin");
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["Guest", "Owner"])("refuses %s", async (value) => {
    bench();
    await expect(agent.act(choose(value))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(trigger().textContent).toContain("Select a role");
  });

  it.each(["disabled", "readOnly"])("changes nothing while %s", async (setting) => {
    bench({ [setting]: true });
    await expect(agent.act(choose("Admin"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(trigger().textContent).toContain("Select a role");
  });

  it("keeps its value when the app cancels", async () => {
    bench({ cancel: true });
    await expect(agent.act(choose("Admin"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    expect(trigger().textContent).toContain("Select a role");
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    approve = false;
    await expect(agent.act(choose("Admin"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    approve = true;
    await expect(agent.act(choose("Admin"))).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
  });

  it("an example turns on the settings it needs and then works from a fresh bench", async () => {
    const list = select.examples.find((item) => item.label === "List its options");
    bench(list?.settings);
    const found = await agent.query({ within: "Role" });
    const entry = "error" in found ? undefined : found[0];
    expect(entry?.items?.map((item) => item.label)).toStrictEqual([
      "Viewer",
      "Editor",
      "Admin",
      "Owner",
    ]);
  });

  it("with multiple, takes a list, replaces it with one label and refuses a disabled option", async () => {
    const { ok: okChosen } = await runExample("Choose two");
    expect({ ok: okChosen, value: chosen() }).toStrictEqual({
      ok: true,
      value: ["viewer", "editor"],
    });
    cleanup();
    const { ok: okReplaced } = await runExample("Replace with one");
    expect({ ok: okReplaced, value: chosen() }).toStrictEqual({ ok: true, value: ["admin"] });
    cleanup();
    const { ok: okDisabled } = await runExample("Disabled in the list");
    expect({ ok: okDisabled, value: chosen() }).toStrictEqual({ ok: false, value: [] });
    cleanup();
    const { ok: okCleared } = await runExample("Clear the choices");
    expect({ ok: okCleared, value: chosen() }).toStrictEqual({ ok: true, value: [] });
  });

  it("every console example names this component", () => {
    const steps = select.examples.flatMap((example) => ("steps" in example ? example.steps : []));
    expect(steps.filter((step) => step.ref !== "Role")).toStrictEqual([]);
  });
});

describe("generated code", () => {
  it("spaces the label from the field", () => {
    expect(select.code({})).toContain('<div className="flex w-64 flex-col gap-2">');
  });

  it("follows the settings", () => {
    expect(select.code({})).not.toContain("multiple");
    const code = select.code({ multiple: true, confirm: true, cancel: true, align: true });
    for (const text of [
      "multiple",
      "data-agent-confirm",
      "details.cancel()",
      "alignItemWithTrigger",
    ]) {
      expect(code).toContain(text);
    }
  });
});

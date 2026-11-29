import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { collapsible } from "@/lab/experiments/collapsible";
import { CollapsibleBench } from "@/lab/experiments/collapsible/collapsible.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: string[] = [];
const agent = createAgent({
  allow: (step) => {
    if (!step.confirm) return true;
    asked.push(step.confirm);
    return approve;
  },
});

const root = "Delivery options";
const act = (action: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref: root, action, args }] });
const note = (value: string) =>
  agent.act({ steps: [{ ref: "Delivery note", action: "setValue", args: [value] }] });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <CollapsibleBench
      settings={settings}
      confirm={settings.confirm ? "Changes the delivery options" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const isOpen = () =>
  screen.getByRole("button", { name: root }).getAttribute("aria-expanded") === "true";

describe("Collapsible, as an agent sees it", () => {
  test("lists setOpen and press, and its state", () => {
    bench();
    const entry = agent
      .snapshot()
      .find((item) => item.component === "collapsible" && !item.offPage);
    expect(entry?.label).toBe(root);
    expect(entry?.actions).toEqual(["setOpen", "press"]);
    expect(entry?.open).toBe(false);
  });

  test("setOpen opens and closes it, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await act("setOpen", true)).ok).toBe(true);
    expect(isOpen()).toBe(true);
    expect((await act("setOpen", false)).ok).toBe(true);
    expect(isOpen()).toBe(false);
    expect(sources).toEqual(["agent", "agent"]);
  });

  test("press opens it like a person's click", async () => {
    bench();
    expect((await agent.act({ steps: [{ ref: root, action: "press" }] })).ok).toBe(true);
    expect(isOpen()).toBe(true);
  });

  test("setOpen with something else than a boolean fails", async () => {
    bench();
    expect((await act("setOpen", "yes")).error?.message).toContain("takes true or false");
    expect(isOpen()).toBe(false);
  });

  test("setOpen to the state it is in succeeds and changes nothing", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await act("setOpen", false)).ok).toBe(true);
    expect(sources).toEqual([]);
  });

  test("fails a canceled change, whichever way the agent asks", async () => {
    bench({ cancel: true });
    expect((await act("setOpen", true)).ok).toBe(false);
    expect((await act("toggle")).ok).toBe(false);
    expect(isOpen()).toBe(false);
  });

  test("offers nothing while disabled", async () => {
    bench({ disabled: true });
    const result = await act("setOpen", true);
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("takes: nothing");
    expect(isOpen()).toBe(false);
  });

  test("opens an unmounted panel to reach its field, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    expect((await note("x")).ok).toBe(true);
    expect(isOpen()).toBe(true);
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source === "agent")).toBe(true);
  });

  test("keeps the field out of reach while disabled or canceled", async () => {
    for (const settings of [{ disabled: true }, { cancel: true }] as Settings[]) {
      const view = bench(settings);
      expect((await note("x")).ok).toBe(false);
      expect(isOpen()).toBe(false);
      view.unmount();
    }
  });

  test.each([false, true])(
    "waits for a person before the marked panel opens or its field changes (keepMounted: %s)",
    async (keepMounted) => {
      bench({ confirm: true, keepMounted });
      approve = false;
      asked.length = 0;
      expect((await note("x")).ok).toBe(false);
      expect((await act("setOpen", true)).ok).toBe(false);
      expect(asked).toContain("Changes the delivery options");
      expect(isOpen()).toBe(false);
      approve = true;
      expect((await act("setOpen", true)).ok).toBe(true);
    },
  );

  test("keeps the field of a closed panel off the page without keepMounted", () => {
    bench();
    expect(screen.queryByLabelText("Delivery note")).toBeNull();
  });

  test("finds the field in a kept panel through query", async () => {
    bench({ keepMounted: true });
    const found = await agent.query({ text: "Delivery note", closed: true });
    expect("error" in found).toBe(false);
  });

  test.each(collapsible.examples.filter((example) => "steps" in example))(
    "the $label example works on its own",
    async (example) => {
      bench({ keepMounted: true, ...example.settings });
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(true);
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(collapsible.code({})).toContain("<CollapsiblePanel>");
    const code = collapsible.code({
      keepMounted: true,
      findable: true,
      disabled: true,
      confirm: true,
      cancel: true,
    });
    for (const text of [
      "keepMounted",
      "hiddenUntilFound",
      "disabled",
      "data-agent-confirm",
      "details.cancel()",
    ])
      expect(code).toContain(text);
  });
});

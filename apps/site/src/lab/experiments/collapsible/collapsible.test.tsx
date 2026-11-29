import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { collapsible } from "@/lab/experiments/collapsible";
import { CollapsibleBench } from "@/lab/experiments/collapsible/collapsible.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: string[] = [];
const agent = createAgent({
  allow: (step) => {
    if (step.confirm === undefined || step.confirm === "") {
      return true;
    }
    asked.push(step.confirm);
    return approve;
  },
});

const root = "Delivery options";
const act = async (action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref: root, action, args }] });
const note = async (value: string) =>
  await agent.act({ steps: [{ ref: "Delivery note", action: "setValue", args: [value] }] });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <CollapsibleBench
      settings={settings}
      confirm={settings.confirm ? "Changes the delivery options" : undefined}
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

const isOpen = () =>
  screen.getByRole("button", { name: root }).getAttribute("aria-expanded") === "true";

describe("Collapsible, as an agent sees it", () => {
  it("lists setOpen and press, and its state", () => {
    bench();
    const entry = agent
      .snapshot()
      .find((item) => item.component === "collapsible" && item.offPage !== true);
    expect(entry?.label).toBe(root);
    expect(entry?.actions).toStrictEqual(["setOpen", "press"]);
    expect(entry?.open).toBe(false);
  });

  it("setOpen opens and closes it, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(act("setOpen", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(isOpen()).toBe(true);
    await expect(act("setOpen", false)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(isOpen()).toBe(false);
    expect(sources).toStrictEqual(["agent", "agent"]);
  });

  it("press opens it like a person's click", async () => {
    bench();
    await expect(agent.act({ steps: [{ ref: root, action: "press" }] })).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(isOpen()).toBe(true);
  });

  it("setOpen with something else than a boolean fails", async () => {
    bench();
    const refused = await act("setOpen", "yes");
    expect(refused.error?.message).toContain("takes true or false");
    expect(isOpen()).toBe(false);
  });

  it("setOpen to the state it is in succeeds and changes nothing", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(act("setOpen", false)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(sources).toStrictEqual([]);
  });

  it("fails a canceled change, whichever way the agent asks", async () => {
    bench({ cancel: true });
    await expect(act("setOpen", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    await expect(act("toggle")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(isOpen()).toBe(false);
  });

  it("offers nothing while disabled", async () => {
    bench({ disabled: true });
    const result = await act("setOpen", true);
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("takes: nothing");
    expect(isOpen()).toBe(false);
  });

  it("opens an unmounted panel to reach its field, as the agent", async () => {
    const sources: string[] = [];
    bench({}, sources);
    await expect(note("x")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(isOpen()).toBe(true);
    expect(sources.length).toBeGreaterThan(0);
    expect(sources.every((source) => source === "agent")).toBe(true);
  });

  it.each<Settings>([{ disabled: true }, { cancel: true }])(
    "keeps the field out of reach with %o",
    async (settings) => {
      bench(settings);
      await expect(note("x")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
      expect(isOpen()).toBe(false);
    },
  );

  it.each([false, true])(
    "waits for a person before the marked panel opens or its field changes (keepMounted: %s)",
    async (keepMounted) => {
      bench({ confirm: true, keepMounted });
      approve = false;
      asked.length = 0;
      await expect(note("x")).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
      await expect(act("setOpen", true)).resolves.toStrictEqual(
        expect.objectContaining({ ok: false }),
      );
      expect(asked).toContain("Changes the delivery options");
      expect(isOpen()).toBe(false);
      approve = true;
      await expect(act("setOpen", true)).resolves.toStrictEqual(
        expect.objectContaining({ ok: true }),
      );
    },
  );

  it("keeps the field of a closed panel off the page without keepMounted", () => {
    bench();
    expect(screen.queryByLabelText("Delivery note")).toBeNull();
  });

  it("finds the field in a kept panel through query", async () => {
    bench({ keepMounted: true });
    const found = await agent.query({ text: "Delivery note", closed: true });
    expect("error" in found).toBe(false);
  });

  it.each(collapsible.examples.filter((example) => "steps" in example))(
    "the $label example works on its own",
    async (example) => {
      bench({ keepMounted: true, ...example.settings });
      if (!("steps" in example)) {
        return;
      }
      const result = await agent.act({ steps: example.steps });
      expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    },
  );
});

describe("generated code", () => {
  it("follows the settings", () => {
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
    ]) {
      expect(code).toContain(text);
    }
  });
});

import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { accordion } from "@/lab/experiments/accordion";
import { AccordionBench } from "@/lab/experiments/accordion/accordion.bench";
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

const root = "Account settings";
const act = (action: string, ...args: unknown[]) =>
  agent.act({ steps: [{ ref: root, action, args }] });
const fill = (ref: string, value: unknown) =>
  agent.act({
    steps: [{ ref, action: typeof value === "boolean" ? "setChecked" : "setValue", args: [value] }],
  });

function bench(settings: Settings = {}, sources: string[] = []) {
  return render(
    <AccordionBench
      settings={settings}
      confirm={settings.confirm ? "Changes the payment section" : undefined}
      onChange={(details) => {
        sources.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const open = () =>
  ["Profile", "Alerts", "Payment"].filter(
    (name) => screen.getByRole("button", { name }).getAttribute("aria-expanded") === "true",
  );

describe("Accordion, as an agent sees it", () => {
  test("lists its six actions and its sections", () => {
    bench();
    const entry = agent.snapshot().find((item) => item.component === "accordion" && !item.offPage);
    expect(entry?.label).toBe(root);
    expect(entry?.actions).toEqual(["setValue", "open", "close", "toggle", "openAll", "closeAll"]);
    expect(entry?.value).toEqual(["profile"]);
  });

  test.each([
    ["setValue", [["Alerts"]], ["Alerts"]],
    ["open", ["Alerts"], ["Alerts"]],
    ["toggle", ["Alerts"], ["Alerts"]],
    ["close", ["Profile"], []],
  ])("%s changes the open sections, as the agent", async (action, args, expected) => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await act(action, ...args);
    expect(result.ok, result.error?.message).toBe(true);
    expect(open()).toEqual(expected);
    expect(sources).toEqual(["agent"]);
  });

  test("openAll and closeAll work with multiple", async () => {
    bench({ multiple: true });
    expect((await act("openAll")).ok).toBe(true);
    expect(open()).toEqual(["Profile", "Alerts", "Payment"]);
    expect((await act("closeAll")).ok).toBe(true);
    expect(open()).toEqual([]);
  });

  test("openAll fails without multiple", async () => {
    bench();
    const result = await act("openAll");
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("needs an accordion with `multiple`");
  });

  test("drops the second section without multiple, and still succeeds", async () => {
    bench();
    expect((await act("setValue", ["alerts", "payment"])).ok).toBe(true);
    expect(open()).toEqual(["Alerts"]);
  });

  test("ignores a second argument with multiple", async () => {
    bench({ multiple: true });
    expect((await act("setValue", "alerts", "payment")).ok).toBe(true);
    expect(open()).toEqual(["Alerts"]);
  });

  test("succeeds without a change when the section can't close", async () => {
    bench({ keepOpen: true });
    for (const result of [await act("close", "profile"), await act("closeAll")])
      expect(result.ok).toBe(true);
    expect(open()).toEqual(["Profile"]);
  });

  test("fills a closed section where it is", async () => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await fill("Weekly digest", true);
    expect(result.ok, result.error?.message).toBe(true);
    expect(open()).toEqual(["Profile"]);
    expect(sources).toEqual([]);
  });

  test("opens sections to find a field once they unmount, and loses it on close", async () => {
    const sources: string[] = [];
    bench({ unmount: true }, sources);
    expect((await fill("Weekly digest", true)).ok).toBe(true);
    expect(open()).toEqual(["Alerts"]);
    expect(sources.every((source) => source === "agent")).toBe(true);
    await act("open", "profile");
    await act("open", "alerts");
    const lost = await agent.act({
      steps: [{ ref: "Weekly digest", action: "expect", args: [true] }],
    });
    expect(lost.ok).toBe(false);
  });

  test("openAll skips the disabled section and open refuses it", async () => {
    bench({ multiple: true, disabled: true });
    await act("openAll");
    expect(open()).toEqual(["Profile", "Alerts"]);
    expect((await act("open", "payment")).error?.message).toContain("is disabled now");
  });

  test("keeps the disabled section's field out of reach", async () => {
    bench({ disabled: true });
    expect((await fill("Invoice email", "a@b.co")).ok).toBe(false);
  });

  test.each([false, true])(
    "waits for a person before filling the marked section (unmount: %s)",
    async (unmount) => {
      bench({ confirm: true, unmount });
      approve = false;
      asked.length = 0;
      expect((await fill("Invoice email", "a@b.co")).ok).toBe(false);
      expect((await act("open", "payment")).ok).toBe(false);
      expect(asked).toContain("Changes the payment section");
      expect(open()).toEqual(["Profile"]);
      approve = true;
      expect((await act("open", "payment")).ok).toBe(true);
    },
  );

  test("fails a canceled setValue, yet reports a canceled open as done", async () => {
    bench({ cancel: true });
    expect((await act("setValue", ["alerts"])).ok).toBe(false);
    expect((await act("open", "alerts")).ok).toBe(true);
    expect(open()).toEqual(["Profile"]);
  });

  test("names an unknown section's choices", async () => {
    bench();
    const result = await act("open", "Coupons");
    expect(result.error?.message).toContain("Its items: profile, alerts, payment.");
  });

  test.fails("query lists the sections by their titles (ui-sdk 0.1.0-beta.19)", async () => {
    bench();
    const found = await agent.query({ within: root });
    if ("error" in found) throw new Error(found.error);
    expect(found[0].items?.map((item) => item.label)).toEqual(["Profile", "Alerts", "Payment"]);
  });

  test.each(accordion.examples.filter((example) => "steps" in example))(
    "the $label example works on its own",
    async (example) => {
      bench(example.settings);
      if (!("steps" in example)) return;
      const result = await agent.act({ steps: example.steps });
      expect(result.ok, result.error?.message).toBe(true);
    },
  );
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(accordion.code({})).toContain("keepMounted");
    expect(accordion.code({ unmount: true })).not.toContain("keepMounted");
    const code = accordion.code({
      multiple: true,
      keepOpen: true,
      disabled: true,
      confirm: true,
      cancel: true,
    });
    for (const text of [
      "multiple",
      "collapsible={false}",
      "<Field disabled>",
      "data-agent-confirm",
      "details.cancel()",
    ])
      expect(code).toContain(text);
  });
});

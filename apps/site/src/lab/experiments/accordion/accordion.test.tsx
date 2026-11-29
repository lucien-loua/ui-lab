import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { accordion } from "@/lab/experiments/accordion";
import { AccordionBench } from "@/lab/experiments/accordion/accordion.bench";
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

const root = "Account settings";
const act = async (action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref: root, action, args }] });
const fill = async (ref: string, value: unknown) =>
  await agent.act({
    steps: [{ ref, action: typeof value === "boolean" ? "setChecked" : "setValue", args: [value] }],
  });

const bench = (settings: Settings = {}, sources: string[] = []) =>
  render(
    <AccordionBench
      settings={settings}
      confirm={settings.confirm ? "Changes the payment section" : undefined}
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

const open = () =>
  ["Profile", "Alerts", "Payment"].filter(
    (name) => screen.getByRole("button", { name }).getAttribute("aria-expanded") === "true",
  );

describe("Accordion, as an agent sees it", () => {
  it("lists its six actions and its sections", () => {
    bench();
    const entry = agent
      .snapshot()
      .find((item) => item.component === "accordion" && item.offPage !== true);
    expect(entry?.label).toBe(root);
    expect(entry?.actions).toStrictEqual([
      "setValue",
      "open",
      "close",
      "toggle",
      "openAll",
      "closeAll",
    ]);
    expect(entry?.value).toStrictEqual(["profile"]);
  });

  it.each([
    ["setValue", [["Alerts"]], ["Alerts"]],
    ["open", ["Alerts"], ["Alerts"]],
    ["toggle", ["Alerts"], ["Alerts"]],
    ["close", ["Profile"], []],
  ])("%s changes the open sections, as the agent", async (action, args, expected) => {
    const sources: string[] = [];
    bench({}, sources);
    const result = await act(action, ...args);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(open()).toStrictEqual(expected);
    expect(sources).toStrictEqual(["agent"]);
  });

  it("openAll and closeAll work with multiple", async () => {
    bench({ multiple: true });
    await expect(act("openAll")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(open()).toStrictEqual(["Profile", "Alerts", "Payment"]);
    await expect(act("closeAll")).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(open()).toStrictEqual([]);
  });

  it("drops the second section without multiple, and still succeeds", async () => {
    bench();
    await expect(act("setValue", ["alerts", "payment"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(open()).toStrictEqual(["Alerts"]);
  });

  it("ignores a second argument with multiple", async () => {
    bench({ multiple: true });
    await expect(act("setValue", "alerts", "payment")).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(open()).toStrictEqual(["Alerts"]);
  });

  it("succeeds without a change when the section can't close", async () => {
    bench({ keepOpen: true });
    for (const result of [await act("close", "profile"), await act("closeAll")]) {
      expect(result.ok).toBe(true);
    }
    expect(open()).toStrictEqual(["Profile"]);
  });

  it("opens sections to find a field once they unmount, and loses it on close", async () => {
    const sources: string[] = [];
    bench({ unmount: true }, sources);
    await expect(fill("Weekly digest", true)).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(open()).toStrictEqual(["Alerts"]);
    expect(sources.every((source) => source === "agent")).toBe(true);
    await act("open", "profile");
    await act("open", "alerts");
    const lost = await agent.act({
      steps: [{ ref: "Weekly digest", action: "expect", args: [true] }],
    });
    expect(lost.ok).toBe(false);
  });

  it("openAll skips the disabled section and open refuses it", async () => {
    bench({ multiple: true, disabled: true });
    await act("openAll");
    expect(open()).toStrictEqual(["Profile", "Alerts"]);
    const refused = await act("open", "payment");
    expect(refused.error?.message).toContain("is disabled now");
  });

  it("keeps the disabled section's field out of reach", async () => {
    bench({ disabled: true });
    await expect(fill("Invoice email", "a@b.co")).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
  });

  it.each([false, true])(
    "waits for a person before filling the marked section (unmount: %s)",
    async (unmount) => {
      bench({ confirm: true, unmount });
      approve = false;
      asked.length = 0;
      await expect(fill("Invoice email", "a@b.co")).resolves.toStrictEqual(
        expect.objectContaining({ ok: false }),
      );
      await expect(act("open", "payment")).resolves.toStrictEqual(
        expect.objectContaining({ ok: false }),
      );
      expect(asked).toContain("Changes the payment section");
      expect(open()).toStrictEqual(["Profile"]);
      approve = true;
      await expect(act("open", "payment")).resolves.toStrictEqual(
        expect.objectContaining({ ok: true }),
      );
    },
  );

  it("fails a canceled setValue, yet reports a canceled open as done", async () => {
    bench({ cancel: true });
    await expect(act("setValue", ["alerts"])).resolves.toStrictEqual(
      expect.objectContaining({ ok: false }),
    );
    await expect(act("open", "alerts")).resolves.toStrictEqual(
      expect.objectContaining({ ok: true }),
    );
    expect(open()).toStrictEqual(["Profile"]);
  });

  it("names an unknown section's choices", async () => {
    bench();
    const result = await act("open", "Coupons");
    expect(result.error?.message).toContain("Its items: profile, alerts, payment.");
  });

  it.fails("query lists the sections by their titles (ui-sdk 0.1.0-beta.20)", async () => {
    bench();
    const found = await agent.query({ within: root });
    if ("error" in found) {
      throw new Error(found.error);
    }
    expect(found[0].items?.map((item) => item.label)).toStrictEqual([
      "Profile",
      "Alerts",
      "Payment",
    ]);
  });

  it.each(accordion.examples.filter((example) => "steps" in example))(
    "the $label example works on its own",
    async (example) => {
      bench(example.settings);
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
    ]) {
      expect(code).toContain(text);
    }
  });
});

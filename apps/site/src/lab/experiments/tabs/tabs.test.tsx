import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, test } from "vite-plus/test";
import { tabs } from "@/lab/experiments/tabs";
import { TabsBench } from "@/lab/experiments/tabs/tabs.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({ allow: (step) => !step.confirm || approve });

function bench(settings: Settings = {}, source: string[] = []) {
  return render(
    <TabsBench
      settings={settings}
      confirm={settings.confirm ? "Changes the settings tab" : undefined}
      onChange={(details) => {
        source.push(details.source);
        if (!settings.cancel) return true;
        details.cancel();
        return false;
      }}
    />,
  );
}

const selected = () => screen.getByRole("tab", { selected: true }).textContent;
const digest = { steps: [{ ref: "Weekly digest", action: "setChecked", args: [true] }] };

describe("Tabs, as an agent sees it", () => {
  test("lists what the other tabs hold, with the tab each belongs to", () => {
    bench();
    const held = agent
      .snapshot()
      .filter((entry) => entry.section)
      .map((entry) => [entry.label, entry.section]);
    expect(held).toEqual([
      ["Email me", "Notifications"],
      ["Email me", "Billing"],
    ]);
  });

  test("sets a control on another tab without changing the tab", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(digest);
    expect(result.ok, result.error?.message).toBe(true);
    expect(selected()).toBe("Profile");
    expect(source).toEqual([]);
  });

  test("takes Tab > Name for a name two tabs hold", async () => {
    bench();
    const ambiguous = await agent.act({
      steps: [{ ref: "Email me", action: "setChecked", args: [true] }],
    });
    expect(ambiguous.ok).toBe(false);
    expect(ambiguous.error?.message).toContain("names 2 components");
    const placed = await agent.act({
      steps: [{ ref: "Notifications > Email me", action: "setChecked", args: [true] }],
    });
    expect(placed.ok, placed.error?.message).toBe(true);
  });

  test("shows the tabs and the selected panel, and names the closed tabs", () => {
    bench({ unmount: true });
    const entries = agent.snapshot().filter((entry) => !entry.offPage);
    const closed = entries.find((entry) => entry.component === "closed");
    expect(
      entries
        .filter((entry) => entry !== closed)
        .map((entry) => entry.label)
        .sort((a = "", b = "") => a.localeCompare(b)),
    ).toEqual(["Display name", "Settings"]);
    expect(closed?.closed).toEqual(["Notifications", "Billing"]);
    expect(closed?.actions).toEqual([]);
  });

  test.each([
    ["a press on a tab", { ref: "Notifications", action: "press" }],
    [
      "setValue with a tab's label",
      { ref: "Settings", action: "setValue", args: ["Notifications"] },
    ],
    [
      "setValue with a tab's value",
      { ref: "Settings", action: "setValue", args: ["notifications"] },
    ],
  ])("selects a tab with %s", async (_, step) => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act({ steps: [step] });
    expect(result.ok, result.error?.message).toBe(true);
    expect(selected()).toBe("Notifications");
    expect(source).toEqual(["agent"]);
  });

  test("reaches a switch behind a closed tab, and leaves that tab selected", async () => {
    bench({ unmount: true });
    const result = await agent.act(digest);
    expect(result.ok, result.error?.message).toBe(true);
    expect(selected()).toBe("Notifications");
    expect(screen.getByRole("switch", { name: "Weekly digest" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    const changes = result.steps[0].changes?.map((change) => [change.label, change.value]);
    expect(changes).toEqual([
      ["Settings", "notifications"],
      ["Weekly digest", true],
    ]);
  });

  test("tells the app about every tab it looks behind", async () => {
    const source: string[] = [];
    bench({ unmount: true }, source);
    await agent.act({ steps: [{ ref: "Coupon", action: "setValue", args: ["SPRING"] }] });
    expect(source).toEqual(["agent", "agent", "agent", "agent"]);
    expect(selected()).toBe("Profile");
  });

  test("lists what the closed tabs hold when a name isn't there", async () => {
    bench({ unmount: true });
    const result = await agent.act({ steps: [{ ref: "Coupon", action: "setValue", args: ["X"] }] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain(
      "Behind what is closed: Notifications: Weekly digest, Email me. Billing: Billing email, Email me.",
    );
  });

  test("refuses a name two tabs hold, and takes Tab > Name", async () => {
    bench({ unmount: true });
    const ambiguous = await agent.act({
      steps: [{ ref: "Email me", action: "setChecked", args: [true] }],
    });
    expect(ambiguous.ok).toBe(false);
    expect(ambiguous.error?.message).toContain('"Email me" is in 2 closed sections');
    const placed = await agent.act({
      steps: [{ ref: "Billing > Email me", action: "setChecked", args: [true] }],
    });
    expect(placed.ok, placed.error?.message).toBe(true);
    expect(selected()).toBe("Billing");
  });

  test("neither selects nor looks behind a disabled tab", async () => {
    bench({ unmount: true, disabled: true });
    const select = await agent.act({
      steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }],
    });
    expect(select.ok).toBe(false);
    const reveal = await agent.act({
      steps: [{ ref: "Billing email", action: "setValue", args: ["a@example.com"] }],
    });
    expect(reveal.ok).toBe(false);
    expect(reveal.error?.message).not.toContain("Billing:");
    expect(selected()).toBe("Profile");
  });

  test("a query with closed reads behind the tabs and puts the selection back", async () => {
    bench({ unmount: true });
    const found = await agent.query({ text: "Weekly digest", closed: true });
    expect("error" in found).toBe(false);
    const [entry] = found as Exclude<typeof found, { error: string }>;
    expect([entry.label, entry.offPage, entry.section]).toEqual([
      "Weekly digest",
      true,
      "Notifications",
    ]);
    expect(selected()).toBe("Profile");
  });

  test("lists the tabs as choices", async () => {
    bench();
    const found = await agent.query({ within: "Settings" });
    expect("error" in found).toBe(false);
    const [entry] = found as Exclude<typeof found, { error: string }>;
    expect(entry.items?.map((item) => item.label)).toEqual(["Profile", "Notifications", "Billing"]);
  });

  test("keeps the tab when the app cancels", async () => {
    bench({ cancel: true });
    expect(
      (await agent.act({ steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }] })).ok,
    ).toBe(false);
    expect(selected()).toBe("Profile");
  });

  test("can't reach behind a tab the app refuses to change", async () => {
    bench({ unmount: true, cancel: true });
    expect((await agent.act(digest)).ok).toBe(false);
    expect(selected()).toBe("Profile");
  });

  test("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    const select = { steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }] };
    approve = false;
    expect((await agent.act(select)).ok).toBe(false);
    approve = true;
    expect((await agent.act(select)).ok).toBe(true);
  });

  test.each([
    ["keeps", {}, "true"],
    ["loses", { unmount: true }, "false"],
  ])("%s a switch the agent turned on once it selects other tabs", async (_, settings, kept) => {
    bench(settings);
    const select = (value: string) =>
      agent.act({ steps: [{ ref: "Settings", action: "setValue", args: [value] }] });
    expect((await agent.act(digest)).ok).toBe(true);
    await select("Profile");
    await select("Billing");
    await select("Notifications");
    expect(screen.getByRole("switch", { name: "Weekly digest" }).getAttribute("aria-checked")).toBe(
      kept,
    );
  });

  test("marks the tabs, not what is inside a panel", async () => {
    bench({ confirm: true });
    approve = true;
    await agent.act({ steps: [{ ref: "Settings", action: "setValue", args: ["Notifications"] }] });
    approve = false;
    const result = await agent.act(digest);
    expect(result.ok, result.error?.message).toBe(true);
  });
});

describe("generated code", () => {
  test("follows the settings", () => {
    expect(tabs.code({})).toContain(" keepMounted ");
    expect(tabs.code({ unmount: true })).not.toContain("keepMounted");
    const code = tabs.code({ disabled: true, manual: true, vertical: true });
    for (const text of [
      "keepMounted",
      'value="billing" disabled',
      'activation="manual"',
      'orientation="vertical"',
    ])
      expect(code).toContain(text);
  });
});

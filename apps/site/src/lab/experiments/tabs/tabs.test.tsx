import { render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { describe, expect, it } from "vite-plus/test";
import { tabs } from "@/lab/experiments/tabs";
import { TabsBench } from "@/lab/experiments/tabs/tabs.bench";
import type { Settings } from "@/lab/types";

let approve = false;
// The bridge has no destroy, so the file shares one.
const agent = createAgent({
  allow: (step) => step.confirm === undefined || step.confirm === "" || approve,
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <TabsBench
      settings={settings}
      confirm={settings.confirm ? "Changes the settings tab" : undefined}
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

const selected = () => screen.getByRole("tab", { selected: true }).textContent;
const digest = { steps: [{ ref: "Weekly digest", action: "setChecked", args: [true] }] };

describe("Tabs, as an agent sees it", () => {
  it("lists what the other tabs hold, with the tab each belongs to", () => {
    bench();
    const held = agent
      .snapshot()
      .filter((entry) => entry.section !== undefined && entry.section !== "")
      .map((entry) => [entry.label, entry.section]);
    expect(held).toStrictEqual([
      ["Email me", "Notifications"],
      ["Email me", "Billing"],
    ]);
  });

  it("sets a control on another tab without changing the tab", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await agent.act(digest);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toBe("Profile");
    expect(source).toStrictEqual([]);
  });

  it("takes Tab > Name for a name two tabs hold", async () => {
    bench();
    const ambiguous = await agent.act({
      steps: [{ ref: "Email me", action: "setChecked", args: [true] }],
    });
    expect(ambiguous.ok).toBe(false);
    expect(ambiguous.error?.message).toContain("names 2 components");
    const placed = await agent.act({
      steps: [{ ref: "Notifications > Email me", action: "setChecked", args: [true] }],
    });
    expect(placed).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("shows the tabs and the selected panel, and names the closed tabs", () => {
    bench({ unmount: true });
    const entries = agent.snapshot().filter((entry) => entry.offPage !== true);
    const closed = entries.find((entry) => entry.component === "closed");
    expect(
      entries
        .filter((entry) => entry !== closed)
        .map((entry) => entry.label)
        .toSorted((a = "", b = "") => a.localeCompare(b)),
    ).toStrictEqual(["Display name", "Settings"]);
    expect(closed?.closed).toStrictEqual(["Notifications", "Billing"]);
    expect(closed?.actions).toStrictEqual([]);
  });

  it.each([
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
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toBe("Notifications");
    expect(source).toStrictEqual(["agent"]);
  });

  it("reaches a switch behind a closed tab, and leaves that tab selected", async () => {
    bench({ unmount: true });
    const result = await agent.act(digest);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toBe("Notifications");
    expect(screen.getByRole("switch", { name: "Weekly digest" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    const changes = result.steps[0].changes?.map((change) => [change.label, change.value]);
    expect(changes).toStrictEqual([
      ["Settings", "notifications"],
      ["Weekly digest", true],
    ]);
  });

  it("tells the app about every tab it looks behind", async () => {
    const source: string[] = [];
    bench({ unmount: true }, source);
    await agent.act({ steps: [{ ref: "Coupon", action: "setValue", args: ["SPRING"] }] });
    expect(source).toStrictEqual(["agent", "agent", "agent", "agent"]);
    expect(selected()).toBe("Profile");
  });

  it("lists what the closed tabs hold when a name isn't there", async () => {
    bench({ unmount: true });
    const result = await agent.act({ steps: [{ ref: "Coupon", action: "setValue", args: ["X"] }] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain(
      "Behind what is closed: Notifications: Weekly digest, Email me. Billing: Billing email, Email me.",
    );
  });

  it("refuses a name two tabs hold, and takes Tab > Name", async () => {
    bench({ unmount: true });
    const ambiguous = await agent.act({
      steps: [{ ref: "Email me", action: "setChecked", args: [true] }],
    });
    expect(ambiguous.ok).toBe(false);
    expect(ambiguous.error?.message).toContain('"Email me" is in 2 closed sections');
    const placed = await agent.act({
      steps: [{ ref: "Billing > Email me", action: "setChecked", args: [true] }],
    });
    expect(placed).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(selected()).toBe("Billing");
  });

  it("neither selects nor looks behind a disabled tab", async () => {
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

  it("a query with closed reads behind the tabs and puts the selection back", async () => {
    bench({ unmount: true });
    const found = await agent.query({ text: "Weekly digest", closed: true });
    expect("error" in found).toBe(false);
    const entry = "error" in found ? undefined : found[0];
    expect([entry?.label, entry?.offPage, entry?.section]).toStrictEqual([
      "Weekly digest",
      true,
      "Notifications",
    ]);
    expect(selected()).toBe("Profile");
  });

  it("lists the tabs as choices", async () => {
    bench();
    const found = await agent.query({ within: "Settings" });
    expect("error" in found).toBe(false);
    const entry = "error" in found ? undefined : found[0];
    expect(entry?.items?.map((item) => item.label)).toStrictEqual([
      "Profile",
      "Notifications",
      "Billing",
    ]);
  });

  it("keeps the tab when the app cancels", async () => {
    bench({ cancel: true });
    await expect(
      agent.act({ steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }] }),
    ).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(selected()).toBe("Profile");
  });

  it("can't reach behind a tab the app refuses to change", async () => {
    bench({ unmount: true, cancel: true });
    await expect(agent.act(digest)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(selected()).toBe("Profile");
  });

  it("waits for a person on a marked step", async () => {
    bench({ confirm: true });
    const select = { steps: [{ ref: "Settings", action: "setValue", args: ["Billing"] }] };
    approve = false;
    await expect(agent.act(select)).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    approve = true;
    await expect(agent.act(select)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it.each([
    ["keeps", {}, "true"],
    ["loses", { unmount: true }, "false"],
  ])("%s a switch the agent turned on once it selects other tabs", async (_, settings, kept) => {
    bench(settings);
    const select = async (value: string) =>
      await agent.act({ steps: [{ ref: "Settings", action: "setValue", args: [value] }] });
    await expect(agent.act(digest)).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    await select("Profile");
    await select("Billing");
    await select("Notifications");
    expect(screen.getByRole("switch", { name: "Weekly digest" }).getAttribute("aria-checked")).toBe(
      kept,
    );
  });

  it("marks the tabs, not what is inside a panel", async () => {
    bench({ confirm: true });
    approve = true;
    await agent.act({ steps: [{ ref: "Settings", action: "setValue", args: ["Notifications"] }] });
    approve = false;
    const result = await agent.act(digest);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
  });
});

describe("generated code", () => {
  it("follows the settings", () => {
    expect(tabs.code({})).toContain(" keepMounted ");
    expect(tabs.code({ unmount: true })).not.toContain("keepMounted");
    const code = tabs.code({ disabled: true, manual: true, vertical: true });
    for (const text of [
      "keepMounted",
      'value="billing" disabled',
      'activation="manual"',
      'orientation="vertical"',
    ]) {
      expect(code).toContain(text);
    }
  });
});

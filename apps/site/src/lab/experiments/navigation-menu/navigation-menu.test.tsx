import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { navigationMenu } from "@/lab/experiments/navigation-menu";
import { NavigationMenuBench } from "@/lab/experiments/navigation-menu/navigation-menu.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lab/lib/wait";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const settle = async () => {
  await reactAct(async () => {
    await wait(50);
  });
};

const act = async (ref: string, action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref, action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}, opened: unknown[] = []) => {
  render(
    <NavigationMenuBench
      settings={settings}
      confirm={settings.confirm ? navigationMenu.confirm : undefined}
      onChange={(details) => {
        opened.push(details.source);
        if (!settings.cancel) {
          return true;
        }
        details.cancel();
        return false;
      }}
    />,
  );
  await settle();
};

const menu = () => agent.snapshot().find((item) => item.component === "navigation-menu");
const buttons = () =>
  agent
    .snapshot()
    .filter((item) => item.component === "button")
    .map((item) => item.label);
const page = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Page" }).value;
const done = { ok: true };

describe("Navigation Menu, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its sections, and the top-level link as a button", async () => {
    await bench();
    expect(menu()?.actions).toStrictEqual(["setValue", "close"]);
    const items = menu()?.items;
    expect(Array.isArray(items) ? items.map((item) => item.label) : items).toStrictEqual([
      "Products",
      "Resources",
      "Enterprise",
      "Pricing",
    ]);
    expect(buttons()).toStrictEqual(["Pricing"]);
  });

  it("lists a panel's links while it is open", async () => {
    await bench();
    await act("Main", "setValue", "resources");
    expect(buttons()).toStrictEqual(["Pricing", "Guides", "Changelog"]);
  });

  it.each(["Billing", "Guides", "Pricing"])("follows the %s link by name", async (name) => {
    await bench();
    const result = await act(name, "press");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(page()).toBe(name);
  });

  it("keeps a pressable link a link, marked as the current page", async () => {
    await bench();
    await act("Pricing", "press");
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link.getAttribute("aria-current")).toBe("page");
  });

  it("opens and closes a panel", async () => {
    const opened: unknown[] = [];
    await bench({}, opened);
    await act("Main", "setValue", "products");
    expect(menu()?.value).toBe("products");
    await act("Main", "close");
    expect(menu()?.value).toBeNull();
    expect(opened).toStrictEqual(["agent", "agent"]);
  });

  it.each(["careers", 3])("reads ok for setValue %j, which opens nothing", async (value) => {
    await bench();
    const result = await act("Main", "setValue", value);
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(buttons()).toStrictEqual(["Pricing"]);
  });

  it("refuses a disabled section", async () => {
    await bench();
    const result = await act("Main", "setValue", "enterprise");
    expect(result.error?.message).toContain("disabled");
    expect(menu()?.value).toBeNull();
  });

  it("fails to open or follow into a panel the app keeps closed", async () => {
    await bench({ cancel: true });
    const opened = await act("Main", "setValue", "products");
    expect(opened.ok).toBe(false);
    const followed = await act("Billing", "press");
    expect(followed.ok).toBe(false);
    expect(page()).toBe("Home");
    const top = await act("Pricing", "press");
    expect(top).toStrictEqual(expect.objectContaining(done));
    expect(page()).toBe("Pricing");
  });

  it.each([
    ["Main", "setValue", ["products"]],
    ["Pricing", "press", []],
  ])("waits for approval for %s %s", async (ref, action, args) => {
    await bench({ confirm: true });
    const refused = await act(ref, action, ...args);
    expect(refused.ok).toBe(false);
    expect(asked).toContain(navigationMenu.confirm);
    expect(page()).toBe("Home");
    approve = true;
    const allowed = await act(ref, action, ...args);
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});

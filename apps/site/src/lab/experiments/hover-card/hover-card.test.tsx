import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { hoverCard } from "@/lab/experiments/hover-card";
import { HoverCardBench } from "@/lab/experiments/hover-card/hover-card.bench";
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
    await wait(80);
  });
};

const act = async (ref: string, action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref, action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <HoverCardBench
      settings={settings}
      confirm={settings.confirm ? hoverCard.confirm : undefined}
      onChange={(details) => {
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

const card = () => agent.snapshot().find((item) => item.component === "hover-card");
const value = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name }).value;
const done = { ok: true };

describe("Hover Card, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed by its link's text, with nothing of a closed card", async () => {
    await bench();
    expect(card()).toStrictEqual(
      expect.objectContaining({ label: "@claude", actions: ["setOpen", "press"], open: false }),
    );
    expect(JSON.stringify(agent.snapshot())).not.toContain("pull requests");
  });

  it("follows the link without opening the card", async () => {
    await bench();
    const result = await act("@claude", "press");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(value("Page")).toBe("Profile");
    expect(card()?.open).toBe(false);
  });

  it("opens the card, reads it and presses its button", async () => {
    await bench();
    await act("@claude", "setOpen", true);
    expect(JSON.stringify(card())).toContain("Reviews the pull requests");
    const result = await act("Follow", "press");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(value("Following")).toBe("Yes");
    expect(card()?.open).toBe(true);
    await act("@claude", "setOpen", false);
    expect(card()?.open).toBe(false);
  });

  it("can't press a button of a closed card", async () => {
    await bench();
    const result = await act("Follow", "press");
    expect(result.ok).toBe(false);
    expect(value("Following")).toBe("No");
  });

  it("keeps a disabled card closed, and its link working", async () => {
    await bench({ disabled: true });
    const opened = await act("@claude", "setOpen", true);
    expect(opened.ok).toBe(false);
    expect(card()?.open).toBe(false);
    await act("@claude", "press");
    expect(value("Page")).toBe("Profile");
  });

  it("fails an opening the app cancels", async () => {
    await bench({ cancel: true });
    const result = await act("@claude", "setOpen", true);
    expect(result.ok).toBe(false);
    expect(card()?.open).toBe(false);
  });

  it.each([
    ["setOpen", [true]],
    ["press", []],
  ])("waits for approval to %s", async (action, args) => {
    await bench({ confirm: true });
    const refused = await act("@claude", action, ...args);
    expect(refused.ok).toBe(false);
    expect(asked).toContain(hoverCard.confirm);
    expect(value("Page")).toBe("Pull request");
    approve = true;
    const allowed = await act("@claude", action, ...args);
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});

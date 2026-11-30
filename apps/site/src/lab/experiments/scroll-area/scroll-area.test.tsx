import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { scrollArea } from "@/lab/experiments/scroll-area";
import { ScrollAreaBench } from "@/lab/experiments/scroll-area/scroll-area.bench";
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

const act = async (ref: string, action: string) => {
  const result = await agent.act({ steps: [{ ref, action }] });
  await reactAct(async () => {
    await wait(30);
  });
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <ScrollAreaBench
      settings={settings}
      confirm={settings.confirm ? scrollArea.confirm : undefined}
      onChange={() => true}
    />,
  );
  await reactAct(async () => {
    await wait(30);
  });
};

const area = () => agent.snapshot().find((item) => item.component === "scroll-area");
const accepted = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Accepted" }).value;
const done = { ok: true };

describe("Scroll Area, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed by its viewport's name, with no action", async () => {
    await bench();
    expect(area()).toStrictEqual(expect.objectContaining({ label: "Release notes", actions: [] }));
  });

  it("gives none of its text", async () => {
    await bench();
    const found = await agent.query({ text: "polish" });
    expect(found).toStrictEqual([]);
    expect(JSON.stringify(agent.snapshot())).not.toContain("polish");
  });

  it("can't be scrolled by name", async () => {
    await bench();
    const result = await act("Release notes", "scrollToEnd");
    expect(result.error?.message).toContain("It takes: nothing");
  });

  it("lists the button that jumps to the end", async () => {
    await bench();
    const jump = agent.snapshot().find((item) => item.label === "Jump to end");
    expect(jump?.component).toBe("button");
  });

  it("presses a button in the area", async () => {
    await bench();
    const result = await act("Accept", "press");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(accepted()).toBe("Yes");
  });

  it("refuses a button the app keeps disabled", async () => {
    await bench({ gated: true });
    const result = await act("Accept", "press");
    expect(result.ok).toBe(false);
    expect(accepted()).toBe("No");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("Accept", "press");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(scrollArea.confirm);
    approve = true;
    const allowed = await act("Accept", "press");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
  });
});

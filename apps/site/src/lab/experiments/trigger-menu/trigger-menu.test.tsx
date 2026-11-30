import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { TriggerMenu, TriggerMenuInput } from "@/components/ui/trigger-menu";
import { triggerMenu } from "@/lab/experiments/trigger-menu";
import { TriggerMenuBench } from "@/lab/experiments/trigger-menu/trigger-menu.bench";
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
    await wait(30);
  });
};

const act = async (action: string, ...args: unknown[]) => {
  const result = await agent.act({ steps: [{ ref: "Message", action, args }] });
  await settle();
  return result;
};

const bench = async (settings: Settings = {}) => {
  render(
    <TriggerMenuBench
      settings={settings}
      confirm={settings.confirm ? triggerMenu.confirm : undefined}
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

const menu = () => agent.snapshot().find((item) => item.component === "trigger-menu");
const field = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Message" });
const chosen = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Chosen" }).value;
const done = { ok: true };
const readOnlyText = "Release notes are ready.";

describe("Trigger Menu, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed as a textarea and a menu under one name", async () => {
    await bench();
    const listed = agent
      .snapshot()
      .filter((item) => item.label === "Message")
      .map((item) => [item.component, item.actions]);
    expect(listed).toStrictEqual([
      ["textarea", ["setValue", "clear"]],
      ["trigger-menu", ["setOpen", "insert", "press"]],
    ]);
  });

  it("writes, opens the menu and inserts a mention, which selects nothing", async () => {
    await bench();
    await act("setValue", "Ask ");
    const opened = await act("open");
    expect(opened).toStrictEqual(expect.objectContaining(done));
    expect(menu()?.open).toBe(true);
    const inserted = await act("insert", "@codex ");
    expect(inserted).toStrictEqual(expect.objectContaining(done));
    expect(field().value).toBe("Ask @codex ");
    expect(chosen()).toBe("Nothing");
  });

  it("reads ok for an insert while closed, and writes nothing", async () => {
    await bench();
    const result = await act("insert", "@codex ");
    expect(result).toStrictEqual(expect.objectContaining(done));
    expect(field().value).toBe("");
  });

  it("stays closed when opened right after a word", async () => {
    await bench();
    await act("setValue", "Ask");
    const result = await act("open");
    expect(result.error?.message).toContain("didn't take");
    expect(field().value).toBe("Ask@");
    expect(menu()?.open).toBe(false);
  });

  it("can't choose a suggestion", async () => {
    await bench();
    await act("open");
    const pressed = await agent.act({
      steps: [{ ref: String(menu()?.ref), action: "press", args: ["Codex"] }],
    });
    expect(pressed.error?.message).toContain('No button "Codex"');
    expect(chosen()).toBe("Nothing");
  });

  it("lists the suggestions of an open menu, the first trigger's only", async () => {
    await bench();
    await act("open", "/");
    const found = await agent.query({ within: String(menu()?.ref) });
    expect(Array.isArray(found) ? found[0]?.items?.map((item) => item.label) : found).toStrictEqual(
      ["Claude", "Codex", "Cursor", "Gemini"],
    );
  });

  it("keeps an agent from writing in a read-only field", async () => {
    await bench({ readOnly: true });
    const set = await act("setValue", "x");
    expect(set.ok).toBe(false);
    const opened = await act("open");
    expect(opened.ok).toBe(false);
    await act("insert", "written");
    expect(field().value).toBe(readOnlyText);
  });

  it("offers nothing while disabled", async () => {
    await bench({ disabled: true });
    const result = await act("open");
    expect(result.error?.message).toContain("It takes: nothing");
    expect(field().value).toBe("");
  });

  it("fails a canceled setValue", async () => {
    await bench({ cancel: true });
    const result = await act("setValue", "x");
    expect(result.ok).toBe(false);
    expect(field().value).toBe("");
  });

  it("fails an open the app cancels, and writes nothing", async () => {
    await bench({ cancel: true });
    const result = await act("open");
    expect(result.ok).toBe(false);
    expect(field().value).toBe("");
  });

  it("refuses text longer than maxLength", async () => {
    render(
      <TriggerMenu triggers={[{ char: "@" }]}>
        <TriggerMenuInput aria-label="Message" maxLength={3} />
      </TriggerMenu>,
    );
    await settle();
    const result = await act("setValue", "abcdef");
    expect(result.ok).toBe(false);
    expect(field().value).toBe("");
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("open");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(triggerMenu.confirm);
    expect(field().value).toBe("");
    approve = true;
    const allowed = await act("open");
    expect(allowed).toStrictEqual(expect.objectContaining(done));
    expect(field().value).toBe("@");
  });
});

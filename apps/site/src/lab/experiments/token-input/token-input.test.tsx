import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { tokenInput } from "@/lab/experiments/token-input";
import { TokenInputBench } from "@/lab/experiments/token-input/token-input.bench";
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

const act = async (action: string, ...args: unknown[]) =>
  await agent.act({ steps: [{ ref: "Message", action, args }] });

const bench = async (settings: Settings = {}, source: string[] = []) => {
  render(
    <TokenInputBench
      settings={settings}
      confirm={settings.confirm ? tokenInput.confirm : undefined}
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
  await reactAct(async () => {
    await wait(30);
  });
};

const entry = () => agent.snapshot().find((item) => item.component === "token-input");
const sends = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Sends" }).value;

const draft = "Ask [mention:claude] about the launch.";
const claude = { type: "mention", value: "claude", label: "Claude", id: "draft-claude" };

describe("Token Input, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its parts and its actions", async () => {
    await bench();
    expect(entry()).toStrictEqual(
      expect.objectContaining({
        label: "Message",
        actions: ["setValue", "insert", "removeToken", "clear"],
        value: ["Ask ", claude, " about the launch."],
      }),
    );
  });

  it("doesn't list which agents can be mentioned", async () => {
    await bench();
    expect(agent.snapshot().map((item) => item.component)).toStrictEqual(["token-input", "input"]);
  });

  it("writes text, which stays text", async () => {
    const source: string[] = [];
    await bench({}, source);
    const result = await act("setValue", "@codex");
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toStrictEqual(["@codex"]);
    expect(source).toStrictEqual(["agent"]);
  });

  it("inserts a mention nobody offered", async () => {
    await bench();
    const result = await act("insert", { type: "mention", value: "ghost", label: "Nobody" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(sends()).toBe(`${draft}[mention:ghost] `);
  });

  it("removes a token by its id, not by its value", async () => {
    await bench();
    const byValue = await act("removeToken", "claude");
    expect(byValue.error?.message).toContain("changed nothing");
    const byId = await act("removeToken", "draft-claude");
    expect(byId).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(sends()).toBe("Ask  about the launch.");
  });

  it("clears", async () => {
    await bench();
    const result = await act("clear");
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(sends()).toBe("");
  });

  it.each([
    ["setValue", [3]],
    ["setValue", [{ type: "mention", value: "codex" }]],
    ["setValue", [{ value: "codex", label: "Codex" }]],
    ["setValue", [["Codex"]]],
    ["insert", 3],
    ["insert", undefined],
    ["insert", { type: "mention", value: "codex" }],
  ])("fails %s with %j and keeps the draft", async (action, value) => {
    await bench();
    const result = await act(action, value);
    expect(result.error?.message).toBe(
      "A part must be text, or a token with a type, a value and a label.",
    );
    expect(sends()).toBe(draft);
  });

  it.each([3, null, {}])("refuses %j as a value", async (value) => {
    await bench();
    const result = await act("setValue", value);
    expect(result.ok).toBe(false);
    expect(sends()).toBe(draft);
  });

  it.each(["disabled", "readOnly"])("offers nothing while %s", async (setting) => {
    await bench({ [setting]: true });
    const result = await act("setValue", "x");
    expect(result.error?.message).toContain("It takes: nothing");
    expect(sends()).toBe(draft);
  });

  it.each([
    ["insert", ["x"]],
    ["clear", []],
    ["removeToken", ["draft-claude"]],
  ])("fails a canceled %s", async (action, args) => {
    await bench({ cancel: true });
    const result = await act(action, ...args);
    expect(result.ok).toBe(false);
    expect(sends()).toBe(draft);
  });

  it("reads ok for a canceled setValue, which changes nothing", async () => {
    await bench({ cancel: true });
    const result = await act("setValue", "x");
    expect(result).toStrictEqual(
      expect.objectContaining({
        ok: true,
        steps: [expect.objectContaining({ result: false })],
      }),
    );
    expect(sends()).toBe(draft);
  });

  it("hides the value and the refusal under data-agent-secret", async () => {
    render(
      <div data-agent-secret="">
        <TokenInputBench settings={{}} onChange={() => true} />
      </div>,
    );
    await reactAct(async () => {
      await wait(30);
    });
    expect(JSON.stringify(agent.snapshot())).not.toContain("launch");
    const refused = await act("insert", 3);
    expect(JSON.stringify(refused)).not.toContain("launch");
    expect(refused.ok).toBe(false);
    const nothing = await act("removeToken", "codex");
    expect(nothing).toStrictEqual(
      expect.objectContaining({
        ok: true,
        steps: [expect.objectContaining({ result: false })],
      }),
    );
  });

  it("waits for approval under data-agent-confirm", async () => {
    await bench({ confirm: true });
    const refused = await act("setValue", "x");
    expect(refused.ok).toBe(false);
    expect(asked).toContain(tokenInput.confirm);
    expect(sends()).toBe(draft);
    approve = true;
    const allowed = await act("setValue", "x");
    expect(allowed).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(sends()).toBe("x");
  });
});

import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { passwordInput } from "@/lab/experiments/password-input";
import { PasswordInputBench } from "@/lab/experiments/password-input/password-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Password";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setPassword = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <PasswordInputBench
      settings={settings}
      confirm={settings.confirm ? passwordInput.confirm : undefined}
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

const field = () => {
  const found = document.querySelector<HTMLInputElement>("input");
  if (found === null) {
    throw new Error("No input");
  }
  return found;
};
const entry = () => agent.snapshot().find((item) => item.component === "password-input");

describe("Password Input, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with its value and visibility actions", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual(["setValue", "clear", "setVisible", "toggleVisible"]);
    expect(entry()).toStrictEqual(expect.objectContaining({ value: "", visible: false }));
  });

  it("sets the password as the agent, and reads it back redacted", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setPassword("hunter2"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.values).toStrictEqual({ [`${entry()?.ref} ${ref}`]: "[redacted]" });
    expect(field().value).toBe("hunter2");
    expect(source).toStrictEqual(["agent"]);
  });

  it("refuses to check its value, since it is private", async () => {
    bench();
    await act(setPassword("hunter2"));
    const result = await act({ ref, action: "expect", args: ["hunter2"] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("is private, so expect can't check it");
  });

  it("shows and hides the password with setVisible and toggleVisible, still redacted", async () => {
    bench();
    await act(setPassword("hunter2"));
    await act({ ref, action: "setVisible", args: [true] });
    expect({ type: field().type, visible: entry()?.visible, value: entry()?.value }).toStrictEqual({
      type: "text",
      visible: true,
      value: "[redacted]",
    });
    await act({ ref, action: "toggleVisible" });
    expect({ type: field().type, visible: entry()?.visible }).toStrictEqual({
      type: "password",
      visible: false,
    });
  });

  it("takes only true or false for setVisible", async () => {
    bench();
    const result = await act({ ref, action: "setVisible", args: ["yes"] });
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("takes true or false");
  });

  it("has no button to press: the toggle is setVisible", async () => {
    bench();
    const result = await act({ ref, action: "press", args: ["Show password"] });
    expect(result.error?.message).toContain("has nothing to press now");
  });

  it("starts shown with defaultVisible", () => {
    bench({ shown: true });
    expect({ type: field().type, visible: entry()?.visible }).toStrictEqual({
      type: "text",
      visible: true,
    });
  });

  it("turns a number into text, and refuses a list", async () => {
    bench();
    await act(setPassword(3));
    expect(field().value).toBe("3");
    const list = await act(setPassword(["a", "b"]));
    expect(list.ok).toBe(false);
    expect(field().value).toBe("3");
  });

  it("clears the password", async () => {
    bench();
    await act(setPassword("hunter2"));
    const result = await act({ ref, action: "clear" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(field().value).toBe("");
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j, not even to show it",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act({ ref, action: "setVisible", args: [true] });
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("takes no setVisible now");
    },
  );

  it("reports a change the app cancels as ok, with result false, and keeps the password", async () => {
    bench({ cancel: true });
    const result = await act(setPassword("hunter2"));
    expect(result.ok).toBe(true);
    expect(result.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
    expect(field().value).toBe("");
  });

  it("reports a canceled show the same way", async () => {
    bench({ cancel: true });
    const result = await act({ ref, action: "setVisible", args: [true] });
    expect(result.ok).toBe(true);
    expect(result.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
    expect(entry()?.visible).toBe(false);
  });

  it("waits for a person before the password changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setPassword("hunter2"));
    expect(asked).toContain(passwordInput.confirm);
    expect({ ok: unasked.ok, value: field().value }).toStrictEqual({ ok: false, value: "" });
    approve = true;
    const approved = await act(setPassword("hunter2"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(field().value).toBe("hunter2");
  });
});

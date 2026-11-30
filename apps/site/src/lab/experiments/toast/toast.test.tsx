import { act as reactAct, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { toastExperiment } from "@/lab/experiments/toast";
import { ToastBench } from "@/lab/experiments/toast/toast.bench";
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

const archive = { ref: "Archive message", action: "press" };
const toast = "Message archived";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const press = (text: string) => ({ ref: toast, action: "press", args: [text] });

const bench = (settings: Settings = {}, details: { source: string }[] = []) =>
  render(
    <ToastBench
      settings={settings}
      confirm={settings.confirm ? toastExperiment.confirm : undefined}
      onChange={(change) => {
        details.push(change);
        return !settings.cancel;
      }}
    />,
  );

const status = () =>
  screen.getByRole<HTMLInputElement>("textbox", { name: "Message status" }).value;
const toasts = () => agent.snapshot().filter((item) => item.component === "toast");
const advance = async (ms: number) => {
  await reactAct(async () => {
    await wait(ms);
  });
};
const expiry = 15_000;

describe("Toast, as an agent sees it", () => {
  afterEach(() => {
    approve = false;
    asked.length = 0;
  });

  it("is absent until a toast shows, then one component with pause and press", async () => {
    bench();
    expect(toasts()).toStrictEqual([]);
    const result = await act(archive);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(result.appeared).toStrictEqual([
      expect.objectContaining({
        component: "toast",
        actions: ["pause", "press"],
        label: toast,
        text: [toast, "Moved out of your inbox."],
        buttons: ["Undo"],
      }),
    ]);
  });

  it("Undo as the agent restores the message and closes the toast", async () => {
    const details: { source: string }[] = [];
    bench({}, details);
    await act(archive);
    const result = await act(press("Undo"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await advance(500);
    expect(status()).toBe("In inbox");
    expect(toasts()).toStrictEqual([]);
    expect(details.map((item) => item.source)).toStrictEqual(["agent"]);
  });

  it("names the buttons when the agent presses another", async () => {
    bench();
    await act(archive);
    const result = await act(press("Nope"));
    expect(result.error?.message).toContain('No button "Nope"');
    expect(result.error?.message).toContain("Buttons: Undo.");
  });

  it(
    "expires after five seconds, and the agent can't find it any more",
    async () => {
      bench();
      await act(archive);
      await advance(5600);
      expect(toasts()).toStrictEqual([]);
      const result = await act(press("Undo"));
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain('No component "Message archived" on the page');
      expect(status()).toBe("Archived");
    },
    expiry,
  );

  it(
    "stays when the agent pauses it, with no action to release it",
    async () => {
      bench();
      await act(archive);
      await act({ ref: toast, action: "pause" });
      await act({ ref: toast, action: "pause", args: [false] });
      await advance(5600);
      expect(toasts()).toHaveLength(1);
      const result = await act(press("Undo"));
      expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    },
    expiry,
  );

  it(
    "stays with duration Infinity until Undo",
    async () => {
      bench({ persistent: true });
      await act(archive);
      await advance(5600);
      expect(toasts()).toHaveLength(1);
    },
    expiry,
  );

  it("reports Undo as pressed while a slow action runs", async () => {
    bench({ slow: true });
    await act(archive);
    const result = await act(press("Undo"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect({ status: status(), buttons: toasts()[0]?.buttons }).toStrictEqual({
      status: "Archived",
      buttons: ["Restoring…"],
    });
    await advance(1400);
    expect(status()).toBe("In inbox");
    expect(toasts()).toStrictEqual([]);
  });

  it("closes the toast and keeps the status when the app refuses the agent's Undo", async () => {
    bench({ cancel: true });
    await act(archive);
    const result = await act(press("Undo"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    await advance(500);
    expect(status()).toBe("Archived");
  });

  it("waits for a person before Archive message runs", async () => {
    bench({ confirm: true });
    const unasked = await act(archive);
    expect(asked).toContain(toastExperiment.confirm);
    expect({ ok: unasked.ok, status: status() }).toStrictEqual({ ok: false, status: "In inbox" });
    approve = true;
    const asked2 = await act(archive);
    expect(asked2).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(status()).toBe("Archived");
  });
});

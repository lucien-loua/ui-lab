import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { createApprovals } from "@/lab/agent/approvals";
import { getAgent } from "@/lab/agent/bridge";
import { useBridge } from "@/lab/agent/use-bridge";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import type { Policy } from "@/lab/lib/search";

const step = { ref: "a", component: "switch", action: "setChecked", args: [true] };
const never = new AbortController().signal;

describe(createApprovals, () => {
  it("answers the question it shows, once", async () => {
    const approvals = createApprovals();
    const verdict = approvals.ask(step, never);
    const id = approvals.get()?.id ?? -1;
    approvals.answer(id, true);
    approvals.answer(id, false);
    await expect(verdict).resolves.toBe("allowed");
    expect(approvals.get()).toBeNull();
  });

  it("ignores an answer to an earlier question", async () => {
    const approvals = createApprovals();
    const first = approvals.ask(step, never);
    const id = approvals.get()?.id ?? -1;
    approvals.answer(id, true);
    await first;
    const second = approvals.ask(step, never);
    approvals.answer(id, true);
    expect(approvals.get()).not.toBeNull();
    approvals.refuse();
    await expect(second).resolves.toBe("refused");
  });

  it("closes when the bridge stops waiting", async () => {
    const approvals = createApprovals();
    const controller = new AbortController();
    const verdict = approvals.ask(step, controller.signal);
    controller.abort();
    await expect(verdict).resolves.toBe("expired");
    expect(approvals.get()).toBeNull();
  });

  it("never leaves a question waiting behind another", async () => {
    const approvals = createApprovals();
    const first = approvals.ask(step, never);
    const second = approvals.ask(step, never);
    await expect(first).resolves.toBe("expired");
    approvals.abandon();
    await expect(second).resolves.toBe("abandoned");
  });
});

const usePolicy = ({ policy }: { policy: Policy }) => useBridge(policy);

const mount = (policy: Policy) => renderHook(usePolicy, { initialProps: { policy } });

const bench = () =>
  render(
    <main aria-label="Bench">
      <Switch aria-label="Email me">
        <SwitchThumb />
      </Switch>
    </main>,
  );

const steps = [{ ref: "Email me", action: "setChecked", args: [true] }];
const checked = () => screen.getByRole("switch").getAttribute("aria-checked");

const asked = async (bridge: ReturnType<typeof mount>) => {
  await expect.poll(() => bridge.result.current.pending).not.toBeNull();
};

describe(useBridge, () => {
  afterEach(() => {
    cleanup();
  });

  it("runs the step once the person allows it", async () => {
    bench();
    const bridge = mount("ask");
    const result = getAgent().act({ steps });
    await asked(bridge);
    act(() => {
      bridge.result.current.answer(bridge.result.current.pending?.id ?? -1, true);
    });
    await expect(result).resolves.toStrictEqual(expect.objectContaining({ ok: true }));
    expect(checked()).toBe("true");
  });

  it("refuses the question on screen when the policy turns to refuse", async () => {
    bench();
    const bridge = mount("ask");
    const result = getAgent().act({ steps });
    await asked(bridge);
    bridge.rerender({ policy: "refuse" });
    await expect(result).resolves.toStrictEqual(expect.objectContaining({ ok: false }));
    expect(checked()).toBe("false");
  });

  it("tells the agent the person left, and frees the bridge for the next component", async () => {
    bench();
    const bridge = mount("ask");
    const left = getAgent().act({ steps });
    await asked(bridge);
    bridge.unmount();
    const result = await left;
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain("left this component before answering");
    mount("allow");
    const next = await getAgent().act({ steps });
    expect(next).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("allows nothing once it is gone", async () => {
    bench();
    mount("allow").unmount();
    const result = await getAgent().act({ steps });
    expect(result.ok).toBe(false);
    expect(checked()).toBe("false");
  });
});

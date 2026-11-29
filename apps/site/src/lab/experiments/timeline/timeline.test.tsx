import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { timeline } from "@/lab/experiments/timeline";
import { TimelineBench } from "@/lab/experiments/timeline/timeline.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Order status";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const advance = { ref: "Advance order", action: "press" };
const entry = () => agent.snapshot().find((item) => item.component === "timeline");
const events = async () => {
  const result = await agent.query({ within: ref });
  if (!Array.isArray(result)) {
    throw new TypeError(result.error);
  }
  return result[0]?.items;
};
const statuses = () =>
  [...document.querySelectorAll<HTMLElement>("[role=listitem]")].map((item) => {
    if (item.dataset.complete !== undefined) {
      return "complete";
    }
    return item.dataset.current === undefined ? "upcoming" : "current";
  });

const bench = (settings: Settings = {}) =>
  render(
    <TimelineBench
      settings={settings}
      confirm={settings.confirm ? timeline.confirm : undefined}
      onChange={() => true}
    />,
  );

describe("Timeline, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is a timeline with the titles and descriptions of its events in order, and nothing to do", () => {
    bench();
    expect(entry()?.actions).toStrictEqual([]);
    expect(entry()?.text).toStrictEqual([
      "Order placed",
      "We received your order.",
      "Packed",
      "Your items are in the box.",
      "Shipped",
      "On its way with the carrier.",
      "Delivered",
      "Left at the door.",
    ]);
  });

  it("lists each event with its time only in a query, with the value that names it", async () => {
    bench();
    expect(entry()?.text?.join(" ")).not.toContain("Nov 1");
    await expect(events()).resolves.toStrictEqual([
      { value: "placed", label: "Order placed Nov 1 We received your order." },
      { value: "packed", label: "Packed Nov 2 Your items are in the box." },
      { value: "shipped", label: "Shipped Nov 3 On its way with the carrier." },
      { value: "delivered", label: "Delivered Expected Nov 5 Left at the door." },
    ]);
  });

  it("narrows its events by text", async () => {
    bench();
    const found = await agent.query({ within: ref, text: "Shipped" });
    expect(Array.isArray(found) ? found[0]?.items : found).toStrictEqual([
      { value: "shipped", label: "Shipped Nov 3 On its way with the carrier." },
    ]);
  });

  it("doesn't show the status: the entry reads the same when the current event moves", async () => {
    bench();
    const before = JSON.stringify([entry(), await events()]);
    expect(statuses()).toStrictEqual(["complete", "current", "upcoming", "upcoming"]);
    const result = await act(advance);
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(statuses()).toStrictEqual(["complete", "complete", "current", "upcoming"]);
    expect(JSON.stringify([entry(), await events()])).toBe(before);
  });

  it("reports nothing in the step that moved the order", async () => {
    bench();
    const result = await act(advance);
    expect(Object.keys(result.steps[0] ?? {})).toStrictEqual(["step", "ref", "result"]);
    expect(result.values).toStrictEqual({});
  });

  it("marks the current event for a person with aria-current, which the agent doesn't read", () => {
    bench();
    const current = document.querySelector("[aria-current=step]");
    expect(current?.textContent).toContain("Packed");
    expect(entry()).not.toHaveProperty("current");
  });

  it("can't focus an event, and reads null for expect", async () => {
    bench();
    const focus = await act({ ref, action: "focus", args: ["shipped"] });
    expect(focus.error?.message).toContain("takes no focus now");
    const expectation = await act({ ref, action: "expect", args: ["Shipped"] });
    expect(expectation.error?.message).toContain("is null");
  });

  it("is the same list without a status", () => {
    bench({ plain: true });
    expect(statuses()).toStrictEqual(["upcoming", "upcoming", "upcoming", "upcoming"]);
    expect(screen.queryAllByRole("listitem")).toHaveLength(4);
    expect(entry()?.text).toHaveLength(8);
  });

  it("waits for a person before the order advances", async () => {
    bench({ confirm: true });
    const unasked = await act(advance);
    expect(asked).toContain(timeline.confirm);
    expect(unasked.ok).toBe(false);
    approve = true;
    const approved = await act(advance);
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(statuses()[2]).toBe("current");
  });
});

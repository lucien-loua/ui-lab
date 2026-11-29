import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { dateInput } from "@/lab/experiments/date-input";
import { DateInputBench } from "@/lab/experiments/date-input/date-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Check-in";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setDate = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <DateInputBench
      settings={settings}
      confirm={settings.confirm ? dateInput.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "date-input");
const submitted = () =>
  [...document.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map(
    (field) => field.value,
  );
const invalid = () => {
  const root = document.querySelector<HTMLElement>("[data-slot=date-input]");
  return root !== null && root.dataset.invalid !== undefined;
};
const failed = async (value: unknown) => {
  const result = await act(setDate(value));
  expect(result.ok).toBe(false);
  expect(result.error?.message).toContain("didn't take");
};

describe("Date Input, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with its ISO date and setValue and clear", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual(["setValue", "clear"]);
    expect(entry()?.value).toBe("2026-06-15");
  });

  it("sets an ISO date as the agent, and the form submits it as ISO", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setDate("2026-07-04"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("2026-07-04");
    expect(submitted()).toStrictEqual(["2026-07-04"]);
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["07/04/2026", "not a date", "2026-02-30", 3, ["2026-07-04"]])(
    "refuses %j, which isn't an ISO date",
    async (value) => {
      bench();
      await failed(value);
      expect(entry()?.value).toBe("2026-06-15");
    },
  );

  it("empties it with null or clear", async () => {
    bench();
    await act(setDate(null));
    expect(entry()?.value).toBeNull();
    await act(setDate("2026-07-04"));
    const result = await act({ ref, action: "clear" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBeNull();
  });

  it("lists min and max, and takes a date outside them, which turns the input invalid", async () => {
    bench({ limits: true });
    expect(entry()).toStrictEqual(
      expect.objectContaining({ min: "2026-01-01", max: "2026-12-31" }),
    );
    const result = await act(setDate("2025-12-31"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(invalid()).toBe(true);
    await act(setDate("2026-06-22"));
    expect(invalid()).toBe(false);
  });

  it("takes an unavailable date too, and marks the input invalid", async () => {
    bench({ weekends: true });
    const result = await act(setDate("2026-06-20"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("2026-06-20");
    expect(invalid()).toBe(true);
  });

  it("takes a date and a time down to the minute", async () => {
    bench({ time: true });
    expect(entry()?.value).toBe("2026-06-15T14:30");
    await act(setDate("2026-07-04T09:15"));
    expect(entry()?.value).toBe("2026-07-04T09:15");
    await failed("2026-07-04T25:00");
  });

  it("gives a date with no time midnight, and drops the time of a date-only input", async () => {
    bench({ time: true });
    await act(setDate("2026-07-04"));
    expect(entry()?.value).toBe("2026-07-04T00:00");
    cleanup();
    bench();
    await act(setDate("2026-07-04T10:00"));
    expect(entry()?.value).toBe("2026-07-04");
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(setDate("2026-07-04"));
      expect(result.error?.message).toContain("takes no setValue now");
      expect(entry()?.value).toBe("2026-06-15");
    },
  );

  it("fails and keeps the date when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    await failed("2026-07-04");
    expect(entry()?.value).toBe("2026-06-15");
  });

  it("waits for a person before the date changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setDate("2026-07-04"));
    expect(asked).toContain(dateInput.confirm);
    expect({ ok: unasked.ok, value: entry()?.value }).toStrictEqual({
      ok: false,
      value: "2026-06-15",
    });
    approve = true;
    const approved = await act(setDate("2026-07-04"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("2026-07-04");
  });
});

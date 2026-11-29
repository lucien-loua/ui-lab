import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { timeInput } from "@/lab/experiments/time-input";
import { TimeInputBench } from "@/lab/experiments/time-input/time-input.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Meeting time";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setTime = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <TimeInputBench
      settings={settings}
      confirm={settings.confirm ? timeInput.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "time-input");
const submitted = () =>
  [...document.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map(
    (field) => field.value,
  );
const invalid = () => {
  const root = document.querySelector<HTMLElement>("[data-slot=time-input]");
  return root !== null && root.dataset.invalid !== undefined;
};
const failed = async (value: unknown) => {
  const result = await act(setTime(value));
  expect(result.ok).toBe(false);
  expect(result.error?.message).toContain("didn't take");
};

describe("Time Input, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with its 24-hour time and setValue and clear", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual(["setValue", "clear"]);
    expect(entry()?.value).toBe("09:30");
  });

  it("sets a 24-hour time as the agent, even on a 12-hour clock, and the form submits it", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setTime("14:45"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("14:45");
    expect(submitted()).toStrictEqual(["14:45"]);
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["2:45 PM", "25:00", "14:60", "14", 3])(
    "refuses %j, which isn't a time",
    async (value) => {
      bench();
      await failed(value);
      expect(entry()?.value).toBe("09:30");
    },
  );

  it("takes the time of a date and time, and empties with null or clear", async () => {
    bench();
    await act(setTime("2026-07-04T10:00"));
    expect(entry()?.value).toBe("10:00");
    await act(setTime(null));
    expect(entry()?.value).toBeNull();
    await act(setTime("14:45"));
    const result = await act({ ref, action: "clear" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBeNull();
  });

  it("drops seconds when it has none, and fills them with 00 when it has them", async () => {
    bench();
    const dropped = await act(setTime("14:45:30"));
    expect(dropped).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("14:45");
    cleanup();
    bench({ seconds: true });
    expect(entry()?.value).toBe("09:30:15");
    await act(setTime("14:45"));
    expect(entry()?.value).toBe("14:45:00");
  });

  it("lists min and max in full, and takes a time outside them, which turns the input invalid", async () => {
    bench({ limits: true });
    expect(entry()).toStrictEqual(expect.objectContaining({ min: "09:00:00", max: "17:30:00" }));
    const result = await act(setTime("08:00"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(invalid()).toBe(true);
    await act(setTime("12:00"));
    expect(invalid()).toBe(false);
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(setTime("14:45"));
      expect(result.error?.message).toContain("takes no setValue now");
      expect(entry()?.value).toBe("09:30");
    },
  );

  it("fails and keeps the time when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    await failed("14:45");
    expect(entry()?.value).toBe("09:30");
  });

  it("waits for a person before the time changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setTime("14:45"));
    expect(asked).toContain(timeInput.confirm);
    expect({ ok: unasked.ok, value: entry()?.value }).toStrictEqual({ ok: false, value: "09:30" });
    approve = true;
    const approved = await act(setTime("14:45"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("14:45");
  });
});

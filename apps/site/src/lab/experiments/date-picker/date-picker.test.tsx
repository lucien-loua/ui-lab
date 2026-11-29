import { cleanup, render } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { datePicker } from "@/lab/experiments/date-picker";
import { DatePickerBench } from "@/lab/experiments/date-picker/date-picker.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Due date";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const setDate = (value: unknown, label = ref) => ({
  ref: label,
  action: "setValue",
  args: [value],
});

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <DatePickerBench
      settings={settings}
      confirm={settings.confirm ? datePicker.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "date-picker");
const typed = () =>
  [...document.querySelectorAll<HTMLInputElement>("input:not([type=hidden])")].map(
    (field) => field.value,
  );
const submitted = () =>
  [...document.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map(
    (field) => field.value,
  );
const failed = async (value: unknown, label = ref) => {
  const result = await act(setDate(value, label));
  expect(result.ok).toBe(false);
  expect(result.error?.message).toContain("didn't take");
};

describe("Date Picker, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed once, under its label, with its date and calendar actions", () => {
    bench();
    const entries = agent.snapshot().filter((item) => item.offPage !== true);
    expect(entries.map((item) => item.label)).toStrictEqual([ref]);
    expect(entry()?.actions).toStrictEqual([
      "setOpen",
      "setValue",
      "clear",
      "setMonth",
      "previous",
      "next",
    ]);
    expect(entry()?.value).toBeNull();
  });

  it("sets an ISO date as the agent, shown in the field's language and submitted as ISO", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(setDate("2026-10-20"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect({ typed: typed(), submitted: submitted(), value: entry()?.value }).toStrictEqual({
      typed: ["10/20/2026"],
      submitted: ["2026-10-20"],
      value: "2026-10-20",
    });
    expect(source).toStrictEqual(["agent"]);
  });

  it("empties it with null", async () => {
    bench();
    await act(setDate("2026-10-20"));
    const result = await act(setDate(null));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBeNull();
  });

  it.each(["10/21/2026", "not a date", 3, "2026-02-30"])(
    "refuses %j, which isn't an ISO date",
    async (value) => {
      bench();
      await act(setDate("2026-10-20"));
      await failed(value);
      expect(entry()?.value).toBe("2026-10-20");
    },
  );

  it("refuses a date outside min and max, and lists them", async () => {
    const source: string[] = [];
    bench({ limits: true }, source);
    expect(entry()).toStrictEqual(
      expect.objectContaining({ min: "2026-10-05", max: "2026-11-20" }),
    );
    await failed("2026-10-01");
    await failed("2026-12-01");
    expect(source).toStrictEqual([]);
    const result = await act(setDate("2026-10-19"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("refuses an unavailable date without asking the app", async () => {
    const source: string[] = [];
    bench({ weekends: true }, source);
    await failed("2026-10-17");
    expect(source).toStrictEqual([]);
    const result = await act(setDate("2026-10-19"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
  });

  it("takes both ends of a range at once on the start input, and has no end component", async () => {
    bench({ range: true });
    const labels = agent
      .snapshot()
      .filter((item) => item.offPage !== true)
      .map((item) => item.label);
    expect(labels).toStrictEqual(["Start date"]);
    await failed("2026-10-20", "Start date");
    const result = await act(setDate(["2026-10-20", "2026-10-25"], "Start date"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect({ typed: typed(), submitted: submitted() }).toStrictEqual({
      typed: ["10/20/2026", "10/25/2026"],
      submitted: ["2026-10-20", "2026-10-25"],
    });
    const missing = await act(setDate("2026-10-25", "End date"));
    expect(missing.error?.message).toContain('No component "End date" on the page');
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(setDate("2026-10-20"));
      expect(result.ok).toBe(false);
      expect(result.error?.message).toContain("takes no setValue now");
      expect(entry()?.value).toBeNull();
    },
  );

  it("fails and keeps the date when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    await failed("2026-10-20");
    expect(entry()?.value).toBeNull();
  });

  it("clears the date", async () => {
    bench({ clear: true });
    await act(setDate("2026-10-20"));
    const result = await act({ ref, action: "clear" });
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBeNull();
  });

  it("opens the calendar and turns its months", async () => {
    bench();
    const opened = await act({ ref, action: "setOpen", args: [true] });
    expect(opened).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.actions).toContain("press");
    await act({ ref, action: "next" });
    expect(entry()?.month).toBe("2026-11");
    await act({ ref, action: "setMonth", args: ["2026-12"] });
    expect(entry()?.month).toBe("2026-12");
  });

  it("refuses a month that isn't one", async () => {
    bench();
    await act(
      { ref, action: "setOpen", args: [true] },
      { ref, action: "setMonth", args: ["2026-12"] },
    );
    const refused = await act({ ref, action: "setMonth", args: ["nonsense"] });
    expect(refused.ok).toBe(false);
    expect(entry()?.month).toBe("2026-12");
  });

  it("waits for a person before the date changes", async () => {
    bench({ confirm: true });
    const unasked = await act(setDate("2026-10-20"));
    expect(asked).toContain(datePicker.confirm);
    expect({ ok: unasked.ok, value: entry()?.value }).toStrictEqual({ ok: false, value: null });
    approve = true;
    const approved = await act(setDate("2026-10-20"));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("2026-10-20");
  });
});

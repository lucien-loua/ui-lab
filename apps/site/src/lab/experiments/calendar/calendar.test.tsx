import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { calendar } from "@/lab/experiments/calendar";
import { CalendarBench } from "@/lab/experiments/calendar/calendar.bench";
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

const ref = "Booking date";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const step = (action: string, value?: unknown) => ({
  ref,
  action,
  args: value === undefined ? [] : [value],
});
const pick = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = async (settings: Settings = {}, source: string[] = []) => {
  render(
    <CalendarBench
      settings={settings}
      confirm={settings.confirm ? calendar.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "calendar");
const booked = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Booked" }).value;
const refused = async (value: unknown) => {
  const result = await act(pick(value));
  expect(result.ok).toBe(false);
  expect(result.error?.message).toContain("didn't take");
};

describe("Calendar, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its month and actions, with no days to press", async () => {
    await bench();
    expect(entry()?.actions).toStrictEqual(["setValue", "setMonth", "previous", "next"]);
    expect(entry()?.month).toBe("2026-10");
    const found = await agent.query({ within: ref });
    expect(Array.isArray(found) ? found[0]?.items : found).toStrictEqual([]);
    const press = await act({ ref, action: "press", args: ["20"] });
    expect(press.error?.message).toContain("has nothing to press now");
  });

  it("picks an ISO date as the agent", async () => {
    const source: string[] = [];
    await bench({}, source);
    await act(pick("2026-10-20"));
    expect(booked()).toBe("2026-10-20");
    expect(entry()?.value).toBe("2026-10-20");
    expect(source).toStrictEqual(["agent"]);
  });

  it.each(["10/21/2026", "2026-02-30", 3])("refuses %j", async (value) => {
    await bench();
    await refused(value);
    expect(booked()).toBe("None");
  });

  it("empties it with null, and has no clear", async () => {
    await bench();
    await act(pick("2026-10-20"), pick(null));
    expect(booked()).toBe("None");
    const clear = await act(step("clear"));
    expect(clear.error?.message).toContain("takes no clear now");
  });

  it("takes a list of one date in single mode, and refuses two", async () => {
    await bench();
    await act(pick(["2026-10-20"]));
    expect(booked()).toBe("2026-10-20");
    await refused(["2026-10-20", "2026-10-21"]);
  });

  it("picks a date of another month without turning to it", async () => {
    await bench();
    await act(pick("2026-12-25"));
    expect(booked()).toBe("2026-12-25");
    expect(entry()?.month).toBe("2026-10");
  });

  it("turns months with next, previous and setMonth, and refuses a month that isn't one", async () => {
    await bench();
    await act(step("next"));
    expect(entry()?.month).toBe("2026-11");
    await act(step("previous"));
    expect(entry()?.month).toBe("2026-10");
    await act(step("setMonth", "2027-01"));
    expect(entry()?.month).toBe("2027-01");
    const wrong = await act(step("setMonth", "nope"));
    expect(wrong.error?.message).toContain("didn't take");
  });

  it("refuses dates outside min and max, and weekends, without asking the app", async () => {
    const source: string[] = [];
    await bench({ limits: true, weekends: true }, source);
    expect(entry()).toStrictEqual(
      expect.objectContaining({ min: "2026-10-05", max: "2026-11-20" }),
    );
    await refused("2026-10-01");
    await refused("2026-10-17");
    expect(source).toStrictEqual([]);
  });

  it("stops next and previous at the limits, but setMonth goes beyond them", async () => {
    await bench({ limits: true });
    await act(step("next"));
    const past = await act(step("next"));
    expect(past.error?.message).toContain("changed nothing");
    const result = await act(step("setMonth", "2027-01"));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.month).toBe("2027-01");
  });

  it("takes both ends of a range at once, in order", async () => {
    await bench({ range: true });
    await act(pick(["2026-10-19", "2026-10-23"]));
    expect(booked()).toBe("2026-10-19, 2026-10-23");
    await refused(["2026-10-23", "2026-10-19"]);
    await refused("2026-10-19");
    await refused(["2026-10-19"]);
  });

  it("refuses a range that holds a weekend", async () => {
    await bench({ range: true, weekends: true });
    await refused(["2026-10-16", "2026-10-19"]);
    expect(booked()).toBe("None");
  });

  it("sorts and dedupes a list of dates, and takes one date as a list", async () => {
    await bench({ multiple: true });
    await act(pick(["2026-10-21", "2026-10-19", "2026-10-19"]));
    expect(booked()).toBe("2026-10-19, 2026-10-21");
    await refused(["2026-10-19", "junk"]);
    await act(pick("2026-10-22"));
    expect(entry()?.value).toStrictEqual(["2026-10-22"]);
  });

  it("forgets the booked date with the mode it was picked in", async () => {
    const { rerender } = render(<CalendarBench settings={{}} onChange={() => true} />);
    await act(pick("2026-10-20"));
    expect(booked()).toBe("2026-10-20");
    rerender(<CalendarBench settings={{ range: true }} onChange={() => true} />);
    expect({ booked: booked(), value: entry()?.value ?? null }).toStrictEqual({
      booked: "None",
      value: null,
    });
  });

  it("reads the picked date again as ok with result false, and doesn't deselect it", async () => {
    await bench({ deselectable: true });
    await act(pick("2026-10-20"));
    const again = await act(pick("2026-10-20"));
    expect(again.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
    expect(booked()).toBe("2026-10-20");
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j, not even to turn the month",
    async (settings) => {
      await bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(step("next"));
      expect(result.error?.message).toContain("takes no next now");
    },
  );

  it("fails and keeps no date when the app cancels the agent's change", async () => {
    await bench({ cancel: true });
    await refused("2026-10-20");
    expect(booked()).toBe("None");
  });

  it("waits for a person before the date changes", async () => {
    await bench({ confirm: true });
    const unasked = await act(pick("2026-10-20"));
    expect(asked).toContain(calendar.confirm);
    expect({ ok: unasked.ok, booked: booked() }).toStrictEqual({ ok: false, booked: "None" });
    approve = true;
    await act(pick("2026-10-20"));
    expect(booked()).toBe("2026-10-20");
  });
});

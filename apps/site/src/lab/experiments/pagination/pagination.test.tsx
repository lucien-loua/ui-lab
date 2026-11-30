import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { pagination } from "@/lab/experiments/pagination";
import { PaginationBench } from "@/lab/experiments/pagination/pagination.bench";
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

const ref = "Results pages";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const move = (action: string, value?: unknown) => ({
  ref,
  action,
  args: value === undefined ? [] : [value],
});

const bench = async (settings: Settings = {}, source: string[] = []) => {
  render(
    <PaginationBench
      settings={settings}
      confirm={settings.confirm ? pagination.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "pagination");
const showing = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Showing" }).value;

describe("Pagination, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
    window.location.hash = "";
  });

  it("is listed with its page and its steps, without the number of pages", async () => {
    await bench();
    expect(entry()?.actions).toStrictEqual(["setPage", "next", "previous", "first", "last"]);
    expect(entry()?.page).toBe(5);
    expect(Object.keys(entry() ?? {})).not.toContain("pageCount");
  });

  it("sets a page as the agent, and reports the app's change too", async () => {
    const source: string[] = [];
    await bench({}, source);
    const result = await act(move("setPage", 8));
    expect(result.steps[0]?.changes?.map((change) => change.value)).toStrictEqual([
      8,
      "Page 8 of 20",
    ]);
    expect(source).toStrictEqual(["agent"]);
  });

  it("moves with next, previous, first and last", async () => {
    await bench();
    await act(move("next"));
    expect(showing()).toBe("Page 6 of 20");
    await act(move("previous"));
    expect(showing()).toBe("Page 5 of 20");
    await act(move("last"));
    expect(showing()).toBe("Page 20 of 20");
    await act(move("first"));
    expect(showing()).toBe("Page 1 of 20");
  });

  it.each([
    [999, "took 20, not 999", "Page 20 of 20"],
    [0, "took 1, not 0", "Page 1 of 20"],
    [2.5, "took 3, not 2.5", "Page 3 of 20"],
  ])("fails for %j but still moves to the nearest page", async (value, message, shown) => {
    await bench();
    const result = await act(move("setPage", value));
    expect(result.ok).toBe(false);
    expect(result.error?.message).toContain(message);
    expect(showing()).toBe(shown);
  });

  it("takes a number in text, and refuses other text and null", async () => {
    await bench();
    await act(move("setPage", "4"));
    expect(showing()).toBe("Page 4 of 20");
    const text = await act(move("setPage", "x"));
    expect(text.error?.message).toContain('takes a number, not "x"');
    const empty = await act(move("setPage", null));
    expect(empty.error?.message).toContain("takes a number, not null");
    expect(showing()).toBe("Page 4 of 20");
  });

  it("fails next on the last page and previous on the first", async () => {
    await bench();
    await act(move("last"));
    const next = await act(move("next"));
    expect(next.error?.message).toContain("changed nothing: it is still 20");
    await act(move("first"));
    const previous = await act(move("previous"));
    expect(previous.error?.message).toContain("changed nothing: it is still 1");
  });

  it("reads the current page again as ok, with result false", async () => {
    await bench();
    const result = await act(move("setPage", 5));
    expect(result.ok).toBe(true);
    expect(result.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
  });

  it("has no press and reads null for expect", async () => {
    await bench();
    const press = await act({ ref, action: "press", args: ["3"] });
    expect(press.error?.message).toContain("has nothing to press now");
    const expectation = await act(move("expect", 5));
    expect(expectation.error?.message).toContain("is null, not 5");
  });

  it("changes the page of a link pagination without following the link", async () => {
    await bench({ links: true });
    await act(move("setPage", 8));
    expect(showing()).toBe("Page 8 of 20");
    expect(document.querySelector("[aria-current=page]")?.getAttribute("href")).toBe("#page-8");
    expect(window.location.hash).toBe("");
  });

  it("offers no step while disabled", async () => {
    await bench({ disabled: true });
    expect(entry()?.actions).toStrictEqual([]);
    const result = await act(move("setPage", 8));
    expect(result.error?.message).toContain("takes no setPage now");
    expect(showing()).toBe("Page 5 of 20");
  });

  it("fails and keeps the page when the app cancels the agent's change", async () => {
    await bench({ cancel: true });
    const result = await act(move("setPage", 8));
    expect(result.error?.message).toContain("didn't take");
    expect(showing()).toBe("Page 5 of 20");
  });

  it("waits for a person before any step moves", async () => {
    await bench({ confirm: true });
    const set = await act(move("setPage", 8));
    const next = await act(move("next"));
    expect([set.ok, next.ok, showing()]).toStrictEqual([false, false, "Page 5 of 20"]);
    expect(asked).toStrictEqual([pagination.confirm, pagination.confirm]);
    approve = true;
    await act(move("next"));
    expect(showing()).toBe("Page 6 of 20");
  });
});

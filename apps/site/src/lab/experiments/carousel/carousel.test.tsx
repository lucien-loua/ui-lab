import { act as reactAct, cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { carousel } from "@/lab/experiments/carousel";
import { CarouselBench } from "@/lab/experiments/carousel/carousel.bench";
import type { Settings } from "@/lab/types";
import { wait } from "@/lib/wait";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "Featured products";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const step = (action: string, value?: unknown) => ({
  ref,
  action,
  args: value === undefined ? [] : [value],
});

// jsdom lays nothing out, so a carousel has one page here: paging is checked in Chrome.
const bench = async (settings: Settings = {}, source: string[] = []) => {
  render(
    <CarouselBench
      settings={settings}
      confirm={settings.confirm ? carousel.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "carousel");
const showing = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Showing" }).value;

describe("Carousel, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is listed with its page, whether it rotates, and its actions", async () => {
    await bench();
    expect(entry()?.actions).toStrictEqual([
      "setPage",
      "next",
      "previous",
      "setPlaying",
      "play",
      "pause",
    ]);
    expect(entry()).toStrictEqual(expect.objectContaining({ page: 1, playing: false }));
  });

  it("lists every slide in a query", async () => {
    await bench();
    const found = await agent.query({ within: ref });
    expect(Array.isArray(found) ? found[0]?.items?.map((item) => item.label) : found).toStrictEqual(
      ["Lamp", "Chair", "Desk", "Shelf", "Rug"],
    );
  });

  it("starts and stops rotating as the agent", async () => {
    const source: string[] = [];
    await bench({}, source);
    await act(step("play"));
    expect(showing()).toContain("rotating");
    await act(step("pause"));
    expect(showing()).toContain("still");
    await act(step("setPlaying", true));
    expect(entry()?.playing).toBe(true);
    expect(source).toStrictEqual(["agent", "agent", "agent"]);
  });

  it("takes only true or false for setPlaying, and a number for setPage", async () => {
    await bench();
    const playing = await act(step("setPlaying", "yes"));
    expect(playing.error?.message).toContain("takes true or false");
    const page = await act(step("setPage", "x"));
    expect(page.error?.message).toContain('takes a number, not "x"');
    const empty = await act(step("setPage", null));
    expect(empty.error?.message).toContain("takes a number, not null");
  });

  it("has no press for an indicator, and reads null for expect", async () => {
    await bench();
    const press = await act({ ref, action: "press", args: ["Page 2"] });
    expect(press.error?.message).toContain("has nothing to press now");
    const expectation = await act(step("expect", 1));
    expect(expectation.error?.message).toContain("is null, not 1");
  });

  it("offers no action while disabled", async () => {
    await bench({ disabled: true });
    expect(entry()?.actions).toStrictEqual([]);
    const result = await act(step("play"));
    expect(result.error?.message).toContain("takes no play now");
  });

  it("fails and stays still when the app cancels the agent's rotation", async () => {
    await bench({ cancel: true });
    const result = await act(step("setPlaying", true));
    expect(result.error?.message).toContain("didn't take");
    expect(showing()).toContain("still");
  });

  it("waits for a person before it rotates", async () => {
    await bench({ confirm: true });
    const unasked = await act(step("play"));
    expect(asked).toContain(carousel.confirm);
    expect({ ok: unasked.ok, playing: entry()?.playing }).toStrictEqual({
      ok: false,
      playing: false,
    });
    approve = true;
    await act(step("play"));
    expect(entry()?.playing).toBe(true);
  });
});

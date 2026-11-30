import { cleanup, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it } from "vite-plus/test";
import { rating } from "@/lab/experiments/rating";
import { RatingBench } from "@/lab/experiments/rating/rating.bench";
import type { Settings } from "@/lab/types";

let approve = false;
const asked: (string | undefined)[] = [];
const agent = createAgent({
  allow: (step) => {
    asked.push(step.confirm);
    return step.confirm === undefined || step.confirm === "" || approve;
  },
});

const ref = "How was your stay?";
const act = async (...steps: { ref: string; action: string; args?: unknown[] }[]) =>
  await agent.act({ steps });
const rate = (value: unknown) => ({ ref, action: "setValue", args: [value] });

const bench = (settings: Settings = {}, source: string[] = []) =>
  render(
    <RatingBench
      settings={settings}
      confirm={settings.confirm ? rating.confirm : undefined}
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

const entry = () => agent.snapshot().find((item) => item.component === "rating");
const readout = () => screen.getByRole<HTMLInputElement>("textbox", { name: "Your score" }).value;
const checked = () =>
  [...document.querySelectorAll("[role=radio][aria-checked=true]")].map((star) =>
    star.getAttribute("aria-label"),
  );
const refused = async (value: unknown) => {
  const result = await act(rate(value));
  expect(result.ok).toBe(false);
  return result.error?.message;
};

describe("Rating, as an agent sees it", () => {
  afterEach(() => {
    cleanup();
    approve = false;
    asked.length = 0;
  });

  it("is a rating named by the Field's label, with its score as text, its maximum and setValue only", () => {
    bench();
    expect(entry()?.label).toBe(ref);
    expect(entry()?.actions).toStrictEqual(["setValue"]);
    expect(entry()).toStrictEqual(expect.objectContaining({ value: "3", max: 5 }));
    expect(checked()).toStrictEqual(["3 stars"]);
  });

  it("sets a score as the agent, and the app's readout follows", async () => {
    const source: string[] = [];
    bench({}, source);
    const result = await act(rate(4));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.value).toBe("4");
    expect(readout()).toBe("4 of 5");
    expect(checked()).toStrictEqual(["4 stars"]);
    expect(source).toStrictEqual(["agent"]);
  });

  it("takes half a star with step 0.5, and refuses a score between two halves", async () => {
    bench({ half: true });
    await act(rate(4.5));
    expect(checked()).toStrictEqual(["4.5 stars"]);
    await expect(refused(4.3)).resolves.toContain("didn't take");
    expect(readout()).toBe("4.5 of 5");
  });

  it("refuses half a star without half stars, and a negative score", async () => {
    bench();
    await expect(refused(4.5)).resolves.toContain("didn't take");
    await expect(refused(-1)).resolves.toContain("didn't take");
    expect(readout()).toBe("3 of 5");
  });

  it("refuses a score above the maximum, and gives the maximum", async () => {
    bench();
    await expect(refused(6)).resolves.toBe(
      "setValue on How was your stay? (c1) takes a number of 5 or less, not 6.",
    );
    cleanup();
    bench({ ten: true });
    const result = await act(rate(8));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(entry()?.max).toBe(10);
  });

  it("turns a number in text into a number, and refuses text that isn't one", async () => {
    bench();
    await act(rate("4"));
    expect(readout()).toBe("4 of 5");
    const message = await refused("four");
    expect(message).toBe("rating c1 takes a number.");
  });

  it("can't clear the score: null is refused, even when deselectable, and there is no clear", async () => {
    bench({ deselectable: true });
    await expect(refused(null)).resolves.toContain("takes a number, not null");
    const clear = await act({ ref, action: "clear" });
    expect(clear.error?.message).toContain("takes no clear now");
    expect(readout()).toBe("3 of 5");
  });

  it("takes 0, which leaves no star checked", async () => {
    bench();
    const result = await act(rate(0));
    expect(result).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(readout()).toBe("0 of 5");
    expect(checked()).toStrictEqual([]);
  });

  it("keeps the readout with the score when the number of stars changes", async () => {
    const { rerender } = render(<RatingBench settings={{}} onChange={() => true} />);
    await act(rate(5));
    rerender(<RatingBench settings={{ ten: true }} onChange={() => true} />);
    expect({ readout: readout(), value: entry()?.value }).toStrictEqual({
      readout: "3 of 10",
      value: "3",
    });
  });

  it("reads the same score again as ok, with result false", async () => {
    bench();
    const result = await act(rate(3));
    expect(result.ok).toBe(true);
    expect(result.steps[0]).toStrictEqual(expect.objectContaining({ result: false }));
  });

  it.each<Settings>([{ disabled: true }, { readOnly: true }])(
    "offers no action while %j",
    async (settings) => {
      bench(settings);
      expect(entry()?.actions).toStrictEqual([]);
      const result = await act(rate(5));
      expect(result.error?.message).toContain("takes no setValue now");
    },
  );

  it("shows a read-only score that no star can pick, as text", () => {
    bench({ readOnly: true });
    expect(entry()?.value).toBe("4.2");
    expect(readout()).toBe("4.2");
  });

  it("fails and keeps the score when the app cancels the agent's change", async () => {
    bench({ cancel: true });
    await expect(refused(5)).resolves.toContain("didn't take");
    expect(readout()).toBe("3 of 5");
  });

  it("waits for a person before the score changes", async () => {
    bench({ confirm: true });
    const unasked = await act(rate(5));
    expect(asked).toContain(rating.confirm);
    expect({ ok: unasked.ok, readout: readout() }).toStrictEqual({ ok: false, readout: "3 of 5" });
    approve = true;
    const approved = await act(rate(5));
    expect(approved).toStrictEqual(expect.objectContaining({ ok: true }));
    expect(readout()).toBe("5 of 5");
  });
});

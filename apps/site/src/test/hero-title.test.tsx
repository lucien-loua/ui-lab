import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { HeroTitle } from "@/components/home/hero-title";

let reducedMotion = false;

const phases = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>("[data-slot=text-rotator-item]")].map(
    (item) => item.dataset.phase,
  );
const wait = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe(HeroTitle, () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
  });

  afterEach(() => {
    reducedMotion = false;
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("gives screen readers the whole title once", () => {
    const { container } = render(<HeroTitle />);
    expect(container.querySelector("h1")?.textContent).toBe(
      "Try it for yourself. Watch an agent use it. Make it yours.",
    );
    expect(container.querySelector("[data-slot=text-rotator]")?.getAttribute("aria-hidden")).toBe(
      "true",
    );
  });

  it("shows one phrase at a time and goes round", () => {
    const { container } = render(<HeroTitle />);
    expect(phases(container)).toStrictEqual(["active", "waiting", "waiting"]);
    wait(2500);
    expect(phases(container)).toStrictEqual(["leaving", "active", "waiting"]);
    wait(5000);
    expect(phases(container)).toStrictEqual(["active", "waiting", "leaving"]);
  });

  it("holds while the pointer is over it", () => {
    const { container } = render(<HeroTitle />);
    const rotator = container.querySelector("[data-slot=text-rotator]");
    if (rotator === null) {
      throw new Error("No rotator");
    }
    fireEvent.pointerEnter(rotator);
    wait(10_000);
    expect(phases(container)).toStrictEqual(["active", "waiting", "waiting"]);
    fireEvent.pointerLeave(rotator);
    wait(2500);
    expect(phases(container)).toStrictEqual(["leaving", "active", "waiting"]);
  });

  it("doesn't rotate for someone who asked for less motion", () => {
    reducedMotion = true;
    const { container } = render(<HeroTitle />);
    wait(10_000);
    expect(phases(container)).toStrictEqual(["active", "waiting", "waiting"]);
  });
});

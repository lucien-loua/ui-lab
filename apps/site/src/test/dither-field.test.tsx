import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { DitherField } from "@/components/primitives/dither";

const Observer = function Observer() {
  return { disconnect: () => {}, observe: () => {}, unobserve: () => {} };
};

describe(DitherField, () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", Observer);
    vi.stubGlobal("ResizeObserver", Observer);
    vi.stubGlobal("matchMedia", () => ({
      addEventListener: () => {},
      matches: false,
      removeEventListener: () => {},
    }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is decoration: hidden from screen readers, with a shader to draw on", () => {
    const { container } = render(<DitherField />);
    const root = container.querySelector<HTMLElement>("[data-slot=dither-field]");
    expect(root?.getAttribute("aria-hidden")).toBe("true");
    expect(root?.querySelector("[data-state]")).not.toBeNull();
  });
});

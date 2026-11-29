import { render } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { DotField } from "@/components/home/hero-dots";

describe(DotField, () => {
  it("is decoration: hidden from screen readers, with a canvas to draw on", () => {
    // jsdom has no 2D context, so the field stays blank there.
    const { container } = render(<DotField />);
    const root = container.querySelector<HTMLElement>("[data-slot=dot-field]");
    expect(root?.getAttribute("aria-hidden")).toBe("true");
    expect(root?.querySelector("canvas")).not.toBeNull();
  });
});

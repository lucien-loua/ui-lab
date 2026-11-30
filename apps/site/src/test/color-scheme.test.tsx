import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { ThemeToggle } from "@/components/theme-toggle";
import { Preferences } from "@/components/ui/preferences";
import { colorScheme } from "@/lib/site/color-scheme";

const sitePreferences = [colorScheme];

const shown = () => document.documentElement.dataset.colorScheme;

const renderSite = () =>
  render(
    <Preferences preferences={sitePreferences}>
      <ThemeToggle />
    </Preferences>,
  );

describe("the site's color scheme", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: false, media: "" }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    act(() => {
      colorScheme.set("system");
    });
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("follows the system until a person picks", () => {
    renderSite();
    expect(shown()).toBe("system");
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect([shown(), localStorage.getItem("theme")]).toStrictEqual(["dark", "dark"]);
    screen.getByRole("button", { name: "Switch to light theme" });
  });

  it("keeps the theme a person picked when it can't be saved", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    renderSite();
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
    expect([shown(), colorScheme.get().resolved]).toStrictEqual(["dark", "dark"]);
  });
});

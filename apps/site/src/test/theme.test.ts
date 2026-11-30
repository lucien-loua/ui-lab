import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { setTheme, useTheme } from "@/lib/site/theme";

describe(useTheme, () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.className = "";
  });

  it("keeps the theme a person picked when it can't be saved", () => {
    vi.stubGlobal("matchMedia", () =>
      Object.assign(new EventTarget(), { matches: false, media: "" }),
    );
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    setTheme("dark");
    const { result } = renderHook(() => useTheme());
    expect([result.current.theme, result.current.resolvedTheme]).toStrictEqual(["dark", "dark"]);
  });
});

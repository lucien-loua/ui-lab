import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/sidebar";
import { wait } from "@/lab/lib/wait";

const media = Object.assign(new EventTarget(), {
  media: "",
  matches: true,
  onchange: null,
  addListener: () => {},
  removeListener: () => {},
});

const setWide = (wide: boolean) => {
  act(() => {
    media.matches = wide;
    media.dispatchEvent(new Event("change"));
  });
};

const settle = async () => {
  await act(async () => {
    await wait(100);
  });
};

const show = async () => {
  render(
    <SidebarProvider>
      <Sidebar title="Experiments">List</Sidebar>
      <SidebarInset>
        <SidebarTrigger label="Toggle experiments" />
      </SidebarInset>
    </SidebarProvider>,
  );
  await settle();
};

const expanded = () =>
  document.querySelector('[aria-label="Toggle experiments"]')?.getAttribute("aria-expanded");

describe(SidebarProvider, () => {
  beforeEach(() => {
    media.matches = true;
    vi.stubGlobal("matchMedia", () => media);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("rests once its panels are read", async () => {
    await show();
    const request = vi.spyOn(globalThis, "requestAnimationFrame");
    await settle();
    expect(request).not.toHaveBeenCalled();
    request.mockRestore();
  });

  it("forgets an open drawer once the panels replace it", async () => {
    media.matches = false;
    await show();
    fireEvent.click(screen.getByRole("button", { name: "Toggle experiments" }));
    await settle();
    expect(expanded()).toBe("true");
    setWide(true);
    await settle();
    setWide(false);
    await settle();
    expect(expanded()).toBe("false");
  });
});

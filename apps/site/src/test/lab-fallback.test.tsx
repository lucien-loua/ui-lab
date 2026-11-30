import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vite-plus/test";
import { LabError, LabNotFound } from "@/lab/elements/fallback";

const show = async (id: string, page: React.ReactElement) => {
  const root = createRootRoute();
  const lab = createRoute({
    getParentRoute: () => root,
    path: "/lab/$component",
    component: () => page,
  });
  const router = createRouter({
    routeTree: root.addChildren([lab]),
    history: createMemoryHistory({ initialEntries: [`/lab/${id}`] }),
  });
  render(<RouterProvider router={router} />);
  return await screen.findByRole("heading", { level: 1 });
};

const Observer = function Observer() {
  return { disconnect: () => {}, observe: () => {}, unobserve: () => {} };
};

describe("The lab's fallback pages", () => {
  beforeAll(() => {
    vi.stubGlobal("IntersectionObserver", Observer);
    globalThis.matchMedia = (media) =>
      Object.assign(new EventTarget(), {
        media,
        matches: media.includes("min-width"),
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
      });
  });

  it("shows the not-found page in the sidebar layout, with no current experiment", async () => {
    const title = await show("nope", <LabNotFound id="nope" />);
    expect(title.textContent).toBe("No component called “nope”");
    expect(screen.getByRole("navigation", { name: "Experiments" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to home" }).getAttribute("href")).toBe("/");
    expect(screen.queryByRole("link", { current: "page" })).toBeNull();
  });

  it("suggests the closest experiments to what was typed", async () => {
    await show("selct", <LabNotFound id="selct" />);
    expect(screen.getByRole("link", { name: "Open Select" }).getAttribute("href")).toBe(
      "/lab/select",
    );
  });

  it("suggests a component by another name people give it", async () => {
    await show("modal", <LabNotFound id="modal" />);
    expect(screen.getByRole("link", { name: "Open Dialog" }).getAttribute("href")).toBe(
      "/lab/dialog",
    );
  });

  it.each(["  ", "a".repeat(41)])("keeps %j out of the title", async (id) => {
    const title = await show("nope", <LabNotFound id={id} />);
    expect(title.textContent).toBe("Component not found");
  });

  it("shows the error page in the sidebar layout, focused on its title", async () => {
    const title = await show("select", <LabError id="select" changed={false} />);
    expect(title.textContent).toBe("Unable to show Select");
    expect(document.activeElement).toBe(title);
    expect(screen.getByRole("link", { current: "page" }).textContent).toBe("Select");
    expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Reset settings" })).toBeNull();
  });

  it("offers to reset the settings when the URL has some", async () => {
    await show("select", <LabError id="select" changed />);
    expect(screen.getByRole("button", { name: "Reset settings" })).toBeTruthy();
  });
});

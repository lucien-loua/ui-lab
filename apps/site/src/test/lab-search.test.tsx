import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { changeSettings, readSearch, resetSetup } from "@/lab/lib/search";
import { defaultHome, readHomeSearch } from "@/lib/site/home-search";
import { Route } from "@/routes/lab.$component";

const open = async (path: string) => {
  const root = createRootRoute();
  const lab = createRoute({
    getParentRoute: () => root,
    path: "/lab/$component",
    validateSearch: readSearch,
    search: { middlewares: Route.options.search?.middlewares ?? [] },
    component: () => <p>Lab</p>,
  });
  const router = createRouter({
    routeTree: root.addChildren([lab]),
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(<RouterProvider router={router} />);
  await screen.findByText("Lab");
  return { router };
};

describe("The lab's link", () => {
  it("keeps only the values it knows", () => {
    expect(
      readSearch({ on: "disabled", width: "5000", tab: "code", panel: "nope", policy: 3, x: 1 }),
    ).toStrictEqual({
      on: "disabled",
      width: 960,
      tab: "code",
      panel: undefined,
      mode: undefined,
      policy: undefined,
    });
  });

  it("changes one setting and keeps the rest of the link", () => {
    expect(
      changeSettings({ on: "rtl", width: 390, tab: "code" }, { disabled: true }),
    ).toStrictEqual({ on: "rtl,disabled", width: 390, tab: "code" });
  });

  it("resets the settings and the width, and keeps the view and the policy", () => {
    const { on, width, ...view } = resetSetup({
      on: "rtl",
      width: 390,
      tab: "code",
      policy: "ask",
    });
    expect([on, width]).toStrictEqual([undefined, undefined]);
    expect(view).toStrictEqual({ tab: "code", policy: "ask" });
  });

  it("keeps the view and the policy on the way to another component, and drops its settings", async () => {
    const { router } = await open("/lab/select?on=disabled&width=390&tab=code&policy=refuse");
    await router.navigate({ to: "/lab/$component", params: { component: "switch" } });
    expect(router.state.location.href).toBe("/lab/switch?tab=code&policy=refuse");
  });

  it("never hands the page a value it doesn't know", async () => {
    const { router } = await open("/lab/select?on=1&width=wide&tab=zzz&policy=root");
    const search: unknown = router.state.matches.at(-1)?.search;
    expect(search).toStrictEqual(
      expect.objectContaining({
        on: undefined,
        width: undefined,
        tab: undefined,
        policy: undefined,
      }),
    );
  });

  it("leaves a default out of the link", async () => {
    const { router } = await open("/lab/select?tab=code&policy=refuse");
    await router.navigate({
      to: "/lab/$component",
      params: { component: "select" },
      search: (current) => ({ ...current, tab: "settings" as const }),
    });
    expect(router.state.location.href).toBe("/lab/select?policy=refuse");
  });

  it("keeps both of two changes made at once", async () => {
    const { router } = await open("/lab/select?tab=code");
    const change = async (key: string) => {
      await router.navigate({
        to: "/lab/$component",
        params: { component: "select" },
        search: (current) => changeSettings(current, { [key]: true }),
        replace: true,
      });
    };
    await Promise.all([change("disabled"), change("rtl")]);
    expect(new URLSearchParams(router.state.location.searchStr).get("on")).toBe("disabled,rtl");
    expect(new URLSearchParams(router.state.location.searchStr).get("tab")).toBe("code");
  });
});

describe("The home page's link", () => {
  it("keeps only a component and a client it knows", () => {
    expect(readHomeSearch({ component: "select", client: "cursor" })).toStrictEqual({
      component: "select",
      client: "cursor",
    });
    expect(readHomeSearch({ component: "nope", client: "nope" })).toStrictEqual({
      component: undefined,
      client: undefined,
    });
  });

  it("opens on a component that exists", () => {
    expect(readHomeSearch(defaultHome)).toStrictEqual(defaultHome);
  });
});

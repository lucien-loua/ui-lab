import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { createCookieStorage } from "@ui-sdk/core";
import { resizableStorageKey } from "@ui-sdk/core/resizable";
import type { ResizableStorage } from "@ui-sdk/react/resizable";
import { useSyncExternalStore } from "react";
import { z } from "zod";

const layouts = z.record(z.string(), z.array(z.number()));

const requestCookie = createIsomorphicFn()
  .server((): string | null | undefined => getRequestHeader("cookie") ?? null)
  .client((): string | null | undefined => undefined);

const layoutStorage: ResizableStorage = {
  getItem: (key) => createCookieStorage(key, { cookie: requestCookie() }).get(),
  setItem: (key, value) => {
    createCookieStorage(key).set(value);
  },
};

const readSavedLayout = (id: string, panels: string[]): number[] | undefined => {
  try {
    const saved: unknown = JSON.parse(layoutStorage.getItem(resizableStorageKey(id)) ?? "{}");
    const layout = layouts.safeParse(saved).data?.[panels.join(",")];
    return layout?.length === panels.length ? layout : undefined;
  } catch {
    return undefined;
  }
};

const unchanged = () => {};
const subscribeNothing = () => unchanged;

const useFirstSize = <Size>(saved: number | undefined, size: Size): number | Size => {
  const hydrating = useSyncExternalStore(
    subscribeNothing,
    () => false,
    () => true,
  );
  return saved === undefined || (saved === 0 && !hydrating) ? size : saved;
};

export { layoutStorage, readSavedLayout, useFirstSize };

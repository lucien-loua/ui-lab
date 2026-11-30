import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

const requestCookie = createIsomorphicFn()
  .server((): string | null | undefined => getRequestHeader("cookie") ?? null)
  .client((): string | null | undefined => undefined);

export { requestCookie };

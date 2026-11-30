import { createCookieStorage, createPreference } from "@ui-sdk/core";
import { clients, defaultHome } from "@/lib/site/home-search";

const createCodingAgent = (cookie: string | null | undefined) =>
  createPreference({
    values: clients.options,
    defaultValue: defaultHome.client,
    attribute: "data-coding-agent",
    storage: createCookieStorage("coding-agent", { cookie }),
  });

export { createCodingAgent };

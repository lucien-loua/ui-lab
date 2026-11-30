import { z } from "zod";
import { experiments } from "@/lab/experiments";

const clients = z.enum(["prompt", "claude-code", "cursor", "vs-code", "codex", "other"]);

type ClientId = z.infer<typeof clients>;

interface HomeSearch {
  component?: string;
  client?: ClientId;
}

const defaultHome = { component: "color-picker", client: "prompt" } as const satisfies HomeSearch;

const isClient = (value: unknown): value is ClientId => clients.safeParse(value).success;

const readHomeSearch = (search: Record<string, unknown>): HomeSearch => ({
  component: experiments.find((item) => item.id === search.component)?.id,
  client: clients.safeParse(search.client).data,
});

export { clients, defaultHome, isClient, readHomeSearch };
export type { ClientId, HomeSearch };

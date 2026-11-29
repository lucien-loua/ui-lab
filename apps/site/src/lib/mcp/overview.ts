import { createServerFn } from "@tanstack/react-start";

import { components } from "@/lib/mcp/catalog";
import { features } from "@/lib/mcp/server";

// A server function: the catalog holds every source file, which pages must not download.
const getMcpOverview = createServerFn().handler(() => ({
  components: components.map(({ id, experiment }) => ({ id, tried: Boolean(experiment) })),
  features: features.map(({ kind, name, description }) => ({ kind, name, description })),
}));

export { getMcpOverview };

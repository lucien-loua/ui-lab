import { createServerFn } from "@tanstack/react-start";

import { components } from "@/lib/mcp/catalog";
import { features } from "@/lib/mcp/server";

const getMcpOverview = createServerFn().handler(() => ({
  components: components.map(({ id, experiment }) => ({ id, tried: Boolean(experiment) })),
  features: features.map(({ kind, name, description }) => ({ kind, name, description })),
}));

export { getMcpOverview };

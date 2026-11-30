import { createServerFn } from "@tanstack/react-start";

import { features } from "@/lib/mcp/server";

const getMcpOverview = createServerFn().handler(() => ({
  features: features.map(({ kind, name, description }) => ({ kind, name, description })),
}));

export { getMcpOverview };

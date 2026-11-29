import { createFileRoute } from "@tanstack/react-router";

import { handleMcpRequest } from "@/lib/mcp/server";

const handle = async ({ request }: { request: Request }) => await handleMcpRequest(request);

export const Route = createFileRoute("/mcp")({
  server: {
    handlers: { GET: handle, POST: handle, DELETE: handle },
  },
});

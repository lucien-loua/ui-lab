import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

import { createServer } from "@/server/mcp-server";

// Stateless Streamable HTTP: every request gets its own server and a JSON answer.
async function handleMcpRequest(request: Request): Promise<Response> {
  // The MCP spec asks servers to check Origin, so another site's page can't call this one.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return new Response("Forbidden origin", { status: 403 });
  }
  // Without sessions there is no stream to open with GET, nor anything to DELETE.
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
  }
  const server = createServer();
  const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await server.close();
  }
}

export { handleMcpRequest };

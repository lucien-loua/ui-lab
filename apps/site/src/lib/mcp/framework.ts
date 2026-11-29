import { McpServer, type PromptCallback } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import type { z } from "zod";

type Feature = {
  kind: "tool" | "prompt";
  name: string;
  description: string;
  register: (server: McpServer) => void;
};

type Tool<Input extends z.ZodRawShape> = {
  name: string;
  title: string;
  description: string;
  input?: Input;
  // Returns Markdown. What it throws reaches the agent as a tool error, with its message.
  run: (input: z.output<z.ZodObject<Input>>) => string;
};

function defineTool<Input extends z.ZodRawShape>({ name, input, run, ...config }: Tool<Input>) {
  const register = (server: McpServer) => {
    const options = { ...config, annotations: { readOnlyHint: true, openWorldHint: false } };
    const reply = (args: unknown) => ({
      content: [{ type: "text" as const, text: run(args as z.output<z.ZodObject<Input>>) }],
    });
    // The SDK calls a tool that has no input schema with the request's details only.
    if (!input) server.registerTool(name, options, () => reply({}));
    else server.registerTool(name, { ...options, inputSchema: input as z.ZodRawShape }, reply);
  };
  return { kind: "tool", name, description: config.description, register } satisfies Feature;
}

// MCP sends every prompt argument as a string.
type PromptShape = Record<string, z.ZodType<string> | z.ZodOptional<z.ZodType<string>>>;

type Prompt<Args extends PromptShape> = {
  name: string;
  title: string;
  description: string;
  args: Args;
  run: (args: z.output<z.ZodObject<Args>>) => string;
};

function definePrompt<Args extends PromptShape>({ name, args, run, ...config }: Prompt<Args>) {
  const register = (server: McpServer) => {
    server.registerPrompt(name, { ...config, argsSchema: args }, ((
      values: z.output<z.ZodObject<Args>>,
    ) => ({
      messages: [{ role: "user" as const, content: { type: "text" as const, text: run(values) } }],
    })) as unknown as PromptCallback<Args>);
  };
  return { kind: "prompt", name, description: config.description, register } satisfies Feature;
}

type Definition = {
  name: string;
  version: string;
  instructions: string;
  features: Feature[];
};

function createMcpHandler({ features, instructions, ...info }: Definition) {
  return async (request: Request): Promise<Response> => {
    // The MCP spec asks servers to check Origin, so another site's page can't call this one.
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) {
      return new Response("Forbidden origin", { status: 403 });
    }
    // Without sessions there is no stream to open with GET, nor anything to DELETE.
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    }
    // A server holds a single connection, so requests can't share one.
    const server = new McpServer(info, { instructions });
    for (const feature of features) feature.register(server);
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
    await server.connect(transport);
    try {
      return await transport.handleRequest(request);
    } finally {
      await server.close();
    }
  };
}

export { createMcpHandler, definePrompt, defineTool };

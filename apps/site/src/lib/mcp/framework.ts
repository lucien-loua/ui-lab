import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";

interface Feature {
  kind: "tool" | "prompt";
  name: string;
  description: string;
  register: (server: McpServer) => void;
}

interface ToolInfo {
  name: string;
  title: string;
  description: string;
}

interface Tool<Input extends z.ZodRawShape> extends ToolInfo {
  input: Input;
  // Returns Markdown. What it throws reaches the agent as a tool error, with its message.
  run: (input: z.output<z.ZodObject<Input>>) => string;
}

interface ToolWithoutInput extends ToolInfo {
  run: () => string;
}

const toolOptions = (info: Omit<ToolInfo, "name">) => ({
  ...info,
  annotations: { readOnlyHint: true, openWorldHint: false },
});

const reply = (text: string) => ({ content: [{ type: "text" as const, text }] });

const defineTool = <Input extends z.ZodRawShape>({ name, input, run, ...info }: Tool<Input>) => {
  const register = (server: McpServer) => {
    const schema = z.object(input);
    const inputSchema: z.ZodRawShape = input;
    server.registerTool(name, { ...toolOptions(info), inputSchema }, (args: unknown) =>
      reply(run(schema.parse(args))),
    );
  };
  return { kind: "tool", name, description: info.description, register } satisfies Feature;
};

// The SDK calls a tool that has no input schema with the request's details only.
const defineToolWithoutInput = ({ name, run, ...info }: ToolWithoutInput) => {
  const register = (server: McpServer) => {
    server.registerTool(name, toolOptions(info), () => reply(run()));
  };
  return { kind: "tool", name, description: info.description, register } satisfies Feature;
};

// MCP sends every prompt argument as a string.
type PromptShape = Record<string, z.ZodType<string> | z.ZodOptional<z.ZodType<string>>>;

interface Prompt<Args extends PromptShape> {
  name: string;
  title: string;
  description: string;
  args: Args;
  run: (args: z.output<z.ZodObject<Args>>) => string;
}

const definePrompt = <Args extends PromptShape>({ name, args, run, ...config }: Prompt<Args>) => {
  const register = (server: McpServer) => {
    const schema = z.object(args);
    const argsSchema: PromptShape = args;
    server.registerPrompt(name, { ...config, argsSchema }, (values: unknown) => ({
      messages: [
        {
          role: "user" as const,
          content: { type: "text" as const, text: run(schema.parse(values)) },
        },
      ],
    }));
  };
  return { kind: "prompt", name, description: config.description, register } satisfies Feature;
};

interface Definition {
  name: string;
  version: string;
  instructions: string;
  features: Feature[];
}

const createMcpHandler =
  ({ features, instructions, ...info }: Definition) =>
  async (request: Request): Promise<Response> => {
    // The MCP spec asks servers to check Origin, so another site's page can't call this one.
    const origin = request.headers.get("origin");
    if (origin !== null && origin !== "" && origin !== new URL(request.url).origin) {
      return new Response("Forbidden origin", { status: 403 });
    }
    // Without sessions there is no stream to open with GET, nor anything to DELETE.
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
    }
    // A server holds a single connection, so requests can't share one.
    const server = new McpServer(info, { instructions });
    for (const feature of features) {
      feature.register(server);
    }
    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
    await server.connect(transport);
    try {
      return await transport.handleRequest(request);
    } finally {
      await server.close();
    }
  };

export { createMcpHandler, definePrompt, defineTool, defineToolWithoutInput };

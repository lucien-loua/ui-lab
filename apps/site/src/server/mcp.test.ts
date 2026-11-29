import { existsSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { describe, expect, test } from "vite-plus/test";

import { experiments } from "@/lab/experiments";
import { collect, components, switches } from "@/server/mcp-catalog";
import { handleMcpRequest } from "@/server/mcp-handler";

const url = "http://localhost:4000/mcp";

async function connect() {
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(url), {
      fetch: (input, init) => handleMcpRequest(new Request(input, init)),
    }),
  );
  return client;
}

async function call(name: string, args: Record<string, unknown> = {}) {
  const client = await connect();
  const result = await client.callTool({ name, arguments: args });
  await client.close();
  const [content] = result.content as { text: string }[];
  return { text: content.text, isError: result.isError === true };
}

describe("MCP server", () => {
  test("offers three read-only tools", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([
      "list_components",
      "get_component",
      "get_setup",
    ]);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint)).toBe(true);
    expect(client.getInstructions()).toContain("get_setup");
  });

  test("answers concurrent calls", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => call("list_components")));
    expect(results.every((result) => result.text.includes("select: experimented"))).toBe(true);
  });

  test("separates experiments from wrappers", async () => {
    const { text } = await call("list_components");
    expect(text).toContain("combobox: experimented");
    expect(text).toContain("dialog: wrapper only");
  });

  test("gives an experiment's files, usage and notes", async () => {
    const { text, isError } = await call("get_component", {
      id: "combobox",
      settings: ["multiple", "confirm"],
    });
    expect(isError).toBe(false);
    for (const part of [
      "### src/components/ui/combobox.tsx",
      "### src/lib/cx.ts",
      "@ui-sdk/react@",
      "@phosphor-icons/react@",
      "<ComboboxChips>",
      "data-agent-confirm",
      "## Notes",
    ])
      expect(text).toContain(part);
  });

  test("says when a component was never tried", async () => {
    const { text } = await call("get_component", { id: "sidebar" });
    expect(text).toContain("Status: wrapper only");
    expect(text).toContain("### src/components/ui/drawer.tsx");
    expect(text).not.toContain("## Notes");
    expect(text).not.toContain("docs/components");
  });

  test.each([
    [{ id: "stepper" }, 'No component "stepper"'],
    [{ id: "select", settings: ["wrap"] }, "Unknown settings: wrap"],
    [{ id: "dialog", settings: ["multiple"] }, "takes no settings"],
  ])("explains what is wrong with %o", async (args, message) => {
    const result = await call("get_component", args);
    expect(result.isError).toBe(true);
    expect(result.text).toContain(message);
  });

  test("gives the setup with every stylesheet", async () => {
    const { text } = await call("get_setup");
    for (const part of [
      "### src/styles/global.css",
      "### src/styles/scroll-fade.css",
      "### src/lib/cx.ts",
      "tailwindcss@",
      "cn@",
      'import "@/styles/global.css";',
      '"paths"',
      "plugins: [tailwindcss()]",
    ])
      expect(text).toContain(part);
  });

  test.each(["GET", "DELETE"])("refuses %s", async (method) => {
    expect((await handleMcpRequest(new Request(url, { method }))).status).toBe(405);
  });

  test("refuses another site's page", async () => {
    const request = new Request(url, {
      method: "POST",
      headers: { origin: "https://example.com" },
    });
    expect((await handleMcpRequest(request)).status).toBe(403);
  });
});

describe("MCP catalog", () => {
  test("resolves every component, with and without its settings", async () => {
    for (const { id, path, docs } of components) {
      expect(() => collect([path]), id).not.toThrow();
      if (docs) expect(existsSync(docs), docs).toBe(true);
    }
    for (const { id } of experiments) {
      const settings = switches(id).map((item) => item.key);
      expect((await call("get_component", { id, settings })).isError).toBe(false);
    }
  });
});

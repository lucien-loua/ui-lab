import { existsSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { describe, expect, test } from "vite-plus/test";
import { z } from "zod";

import { experiments } from "@/lab/experiments";
import { collect, components } from "@/lib/mcp/catalog";
import { createMcpHandler, defineTool } from "@/lib/mcp/framework";
import { features, handleMcpRequest } from "@/lib/mcp/server";

const url = "http://localhost:4000/mcp";

async function connect(handle = handleMcpRequest) {
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(url), {
      fetch: (input, init) => handle(new Request(input, init)),
    }),
  );
  return client;
}

async function call(name: string, args?: Record<string, unknown>, handle = handleMcpRequest) {
  const client = await connect(handle);
  const result = await client.callTool({ name, arguments: args });
  await client.close();
  const [content] = result.content as { text: string }[];
  return { text: content.text, isError: result.isError === true };
}

const example = createMcpHandler({
  name: "example",
  version: "1.0.0",
  instructions: "Greets.",
  features: [
    defineTool({ name: "ping", title: "Ping", description: "Answers.", run: () => "pong" }),
    defineTool({
      name: "greet",
      title: "Greet",
      description: "Greets someone.",
      input: { who: z.string() },
      run: ({ who }) => {
        if (!who) throw new Error("Nobody to greet.");
        return `Hello ${who}`;
      },
    }),
  ],
});

describe("MCP framework", () => {
  test("describes each feature, for pages that list them", () => {
    expect(features.map(({ kind, name }) => `${kind} ${name}`)).toEqual([
      "tool list_components",
      "tool get_component",
      "tool get_setup",
      "prompt add_component",
    ]);
    expect(features.every((feature) => feature.description)).toBe(true);
  });

  test("announces the server and marks its tools read-only", async () => {
    const client = await connect(example);
    const { tools } = await client.listTools();
    expect(client.getServerVersion()?.name).toBe("example");
    expect(client.getInstructions()).toBe("Greets.");
    expect(tools.map((tool) => tool.name)).toEqual(["ping", "greet"]);
    expect(tools.every((tool) => tool.annotations?.readOnlyHint)).toBe(true);
  });

  test("runs tools with and without an input", async () => {
    expect((await call("ping", undefined, example)).text).toBe("pong");
    expect((await call("greet", { who: "Ada" }, example)).text).toBe("Hello Ada");
  });

  test("turns what a tool throws into a tool error", async () => {
    expect(await call("greet", { who: "" }, example)).toEqual({
      text: "Nobody to greet.",
      isError: true,
    });
  });

  test("refuses an input of the wrong shape", async () => {
    const result = await call("greet", { who: 1 }, example);
    expect(result.isError).toBe(true);
    expect(result.text).toContain("who");
  });

  test("answers concurrent calls", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, () => call("ping", undefined, example)),
    );
    expect(results.every((result) => result.text === "pong")).toBe(true);
  });

  test.each(["GET", "DELETE"])("refuses %s", async (method) => {
    expect((await example(new Request(url, { method }))).status).toBe(405);
  });

  test("refuses another site's page", async () => {
    const request = new Request(url, {
      method: "POST",
      headers: { origin: "https://example.com" },
    });
    expect((await example(request)).status).toBe(403);
  });
});

describe("MCP tools", () => {
  test("offers three tools and says where to start", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual([
      "list_components",
      "get_component",
      "get_setup",
    ]);
    expect(client.getInstructions()).toContain("get_setup");
    expect(client.getInstructions()).toContain("Never file an issue without the person's yes");
  });

  test("separates experiments from wrappers", async () => {
    const { text } = await call("list_components");
    expect(text).toContain("combobox: experimented");
    expect(text).toContain("popover: wrapper only");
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
    const unchecked = await call("get_component", { id: "tabs" });
    expect(unchecked.text).not.toContain("## Checked in a browser");
  });

  test("keeps what was checked in a browser apart from the tested notes", async () => {
    const { text } = await call("get_component", { id: "dialog" });
    const notes = text.indexOf("## Notes");
    const browser = text.indexOf("## Checked in a browser");
    expect(notes).toBeGreaterThan(-1);
    expect(browser).toBeGreaterThan(notes);
    expect(text.slice(browser)).toContain("not by a test");
  });

  test("says when a component was never tried", async () => {
    const { text } = await call("get_component", { id: "sidebar" });
    expect(text).toContain("Status: wrapper only");
    expect(text).toContain("### src/components/ui/drawer.tsx");
    expect(text).not.toContain("## Notes");
    expect(text).not.toContain("docs/components");
    expect(text).not.toContain("## Examples from the ui-sdk docs");
  });

  test("warns that the ui-sdk docs' examples are styled by web.css", async () => {
    for (const id of ["drawer", "select"]) {
      const { text } = await call("get_component", { id });
      const section = text.slice(text.indexOf("## Examples from the ui-sdk docs"));
      expect(section).toContain("styled by the docs site alone");
      expect(section).toContain("min-h-0 flex-1 overflow-y-auto");
      expect(section).toContain("render={<Button");
      expect(section).toContain("CaretDownIcon");
    }
  });

  test.each([
    [{ id: "stepper" }, 'No component "stepper"'],
    [{ id: "select", settings: ["wrap"] }, "Unknown settings: wrap"],
    [{ id: "popover", settings: ["multiple"] }, "takes no settings"],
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
      'import tailwindcss from "@tailwindcss/vite";',
      "only run at build time",
      "starter page",
      'matchMedia("(prefers-color-scheme: dark)")',
    ])
      expect(text).toContain(part);
  });

  test("gives every experiment with all its settings", async () => {
    for (const { id } of experiments) {
      const component = components.find((candidate) => candidate.id === id);
      const settings = component?.settings.map((setting) => setting.key);
      expect((await call("get_component", { id, settings })).isError).toBe(false);
    }
  });
});

async function prompt(args: Record<string, string>) {
  const client = await connect();
  const { messages } = await client.getPrompt({ name: "add_component", arguments: args });
  await client.close();
  return (messages[0].content as { text: string }).text;
}

describe("add_component prompt", () => {
  test("is offered with its arguments", async () => {
    const client = await connect();
    const { prompts } = await client.listPrompts();
    expect(prompts.map((item) => item.name)).toEqual(["add_component"]);
    expect(prompts[0].arguments?.map((item) => [item.name, item.required])).toEqual([
      ["id", true],
      ["settings", false],
    ]);
  });

  test("completes a component's id", async () => {
    const client = await connect();
    const { completion } = await client.complete({
      ref: { type: "ref/prompt", name: "add_component" },
      argument: { name: "id", value: "com" },
    });
    expect(completion.values).toEqual(["combobox", "command"]);
  });

  test("completes the last setting key of the chosen component", async () => {
    const client = await connect();
    const complete = async (value: string, id = "select") =>
      (
        await client.complete({
          ref: { type: "ref/prompt", name: "add_component" },
          argument: { name: "settings", value },
          context: { arguments: { id } },
        })
      ).completion.values;
    expect(await complete("mul")).toEqual(["multiple"]);
    expect(await complete("multiple,re")).toEqual(["multiple,readOnly", "multiple,required"]);
    expect(await complete("required, re")).toEqual(["required,readOnly"]);
    expect(await complete("mul", "popover")).toEqual([]);
  });

  test("passes the settings on to the tool call", async () => {
    const text = await prompt({ id: "combobox", settings: "multiple, confirm" });
    expect(text).toContain('{"id":"combobox","settings":["multiple","confirm"]}');
    expect(text).toContain("usage code");
  });

  test("asks before reporting a ui-sdk bug", async () => {
    expect(await prompt({ id: "select" })).toContain(
      "offer to report it; file nothing before I say yes",
    );
  });

  test("warns about a component the lab never tried", async () => {
    expect(await prompt({ id: "popover" })).toContain("hasn't tried this component");
  });

  test.each([
    [{ id: "stepper" }, 'No component "stepper"'],
    [{ id: "select", settings: "wrap" }, "Unknown settings: wrap"],
  ])("refuses %o", async (args, message) => {
    await expect(prompt(args)).rejects.toThrow(message);
  });
});

describe("MCP catalog", () => {
  test("resolves every component and finds its docs page", () => {
    for (const { id, path, docs } of components) {
      expect(() => collect([path]), id).not.toThrow();
      if (docs) expect(existsSync(docs), docs).toBe(true);
    }
  });
});

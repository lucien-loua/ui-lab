import { existsSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { describe, expect, it, vi } from "vite-plus/test";
import { z } from "zod";

import { experiments } from "@/lab/experiments";
import type { Experiment } from "@/lab/types";
import { collect, components } from "@/lib/mcp/catalog";
import { createMcpHandler, defineTool, defineToolWithoutInput } from "@/lib/mcp/framework";
import { features, handleMcpRequest } from "@/lib/mcp/server";

// Every component has its experiment, so one is taken away: what the server says of a component
// the lab never tried stays covered.
vi.mock(import("@/lab/experiments"), async (importOriginal) => {
  const actual = await importOriginal<{ experiments: Experiment[] }>();
  return { experiments: actual.experiments.filter((experiment) => experiment.id !== "separator") };
});

const url = "http://localhost:4000/mcp";

const connect = async (handle = handleMcpRequest) => {
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(url), {
      fetch: async (input, init) => await handle(new Request(input, init)),
    }),
  );
  return client;
};

const textContent = z.object({ text: z.string() });

const call = async (name: string, args?: Record<string, unknown>, handle = handleMcpRequest) => {
  const client = await connect(handle);
  const result = await client.callTool({ name, arguments: args });
  await client.close();
  const [content] = z.tuple([textContent]).parse(result.content);
  return { text: content.text, isError: result.isError === true };
};

const example = createMcpHandler({
  name: "example",
  version: "1.0.0",
  instructions: "Greets.",
  features: [
    defineToolWithoutInput({
      name: "ping",
      title: "Ping",
      description: "Answers.",
      run: () => "pong",
    }),
    defineTool({
      name: "greet",
      title: "Greet",
      description: "Greets someone.",
      input: { who: z.string() },
      run: ({ who }) => {
        if (who === "") {
          throw new Error("Nobody to greet.");
        }
        return `Hello ${who}`;
      },
    }),
  ],
});

describe("MCP framework", () => {
  it("describes each feature, for pages that list them", () => {
    expect(features.map(({ kind, name }) => `${kind} ${name}`)).toStrictEqual([
      "tool list_components",
      "tool get_component",
      "tool get_setup",
      "prompt add_component",
    ]);
    const undescribed = features.filter((feature) => feature.description === "");
    expect(undescribed).toStrictEqual([]);
  });

  it("announces the server and marks its tools read-only", async () => {
    const client = await connect(example);
    const { tools } = await client.listTools();
    expect(client.getServerVersion()?.name).toBe("example");
    expect(client.getInstructions()).toBe("Greets.");
    expect(tools.map((tool) => tool.name)).toStrictEqual(["ping", "greet"]);
    const writing = tools.filter((tool) => tool.annotations?.readOnlyHint !== true);
    expect(writing).toStrictEqual([]);
  });

  it("runs tools with and without an input", async () => {
    const pong = await call("ping", undefined, example);
    const greeting = await call("greet", { who: "Ada" }, example);
    expect(pong.text).toBe("pong");
    expect(greeting.text).toBe("Hello Ada");
  });

  it("turns what a tool throws into a tool error", async () => {
    await expect(call("greet", { who: "" }, example)).resolves.toStrictEqual({
      text: "Nobody to greet.",
      isError: true,
    });
  });

  it("refuses an input of the wrong shape", async () => {
    const result = await call("greet", { who: 1 }, example);
    expect(result).toStrictEqual(expect.objectContaining({ isError: true }));
    expect(result.text).toContain("who");
  });

  it("answers concurrent calls", async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, async () => await call("ping", undefined, example)),
    );
    expect(results.map((result) => result.text)).toStrictEqual(
      Array.from({ length: 8 }, () => "pong"),
    );
  });

  it.each(["GET", "DELETE"])("refuses %s", async (method) => {
    const response = await example(new Request(url, { method }));
    expect(response.status).toBe(405);
  });

  it("refuses another site's page", async () => {
    const request = new Request(url, {
      method: "POST",
      headers: { origin: "https://example.com" },
    });
    const response = await example(request);
    expect(response.status).toBe(403);
  });
});

describe("MCP tools", () => {
  it("offers three tools and says where to start", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toStrictEqual([
      "list_components",
      "get_component",
      "get_setup",
    ]);
    expect(client.getInstructions()).toContain("get_setup");
    expect(client.getInstructions()).toContain("Never file an issue without the person's yes");
  });

  it("separates experiments from wrappers", async () => {
    const { text } = await call("list_components");
    expect(text).toContain("combobox: experimented");
    expect(text).toContain("separator: wrapper only");
  });

  it("leaves out the sidebar, which the lab builds for itself and ui-sdk doesn't have", async () => {
    const { text } = await call("list_components");
    expect(text).not.toContain("sidebar");
    const result = await call("get_component", { id: "sidebar" });
    expect(result).toStrictEqual(expect.objectContaining({ isError: true }));
  });

  it("gives an experiment's files, usage and notes", async () => {
    const result = await call("get_component", {
      id: "combobox",
      settings: ["multiple", "confirm"],
    });
    expect(result).toStrictEqual(expect.objectContaining({ isError: false }));
    for (const part of [
      "### src/components/ui/combobox.tsx",
      "### src/lib/cx.ts",
      "@ui-sdk/react@",
      "@phosphor-icons/react@",
      "<ComboboxChips>",
      "data-agent-confirm",
      "## Notes",
    ]) {
      expect(result.text).toContain(part);
    }
    const unchecked = await call("get_component", { id: "tabs" });
    expect(unchecked.text).not.toContain("## Checked in a browser");
  });

  it("keeps what was checked in a browser apart from the tested notes", async () => {
    const { text } = await call("get_component", { id: "dialog" });
    const notes = text.indexOf("## Notes");
    const browser = text.indexOf("## Checked in a browser");
    expect(notes).toBeGreaterThan(-1);
    expect(browser).toBeGreaterThan(notes);
    expect(text.slice(browser)).toContain("not by a test");
  });

  it("ships the calendar and the input group with the date picker, which doesn't re-export them", async () => {
    const { text } = await call("get_component", { id: "date-picker" });
    expect(text).toContain("### src/components/ui/calendar.tsx");
    expect(text).toContain("### src/components/ui/input.tsx");
  });

  it("says when a component was never tried", async () => {
    const { text } = await call("get_component", { id: "separator" });
    expect(text).toContain("Status: wrapper only");
    expect(text).toContain("### src/components/ui/separator.tsx");
    expect(text).not.toContain("## Notes");
    expect(text).toContain("docs/components/separator.md");
  });

  it.each(["drawer", "select"])(
    "warns that the ui-sdk docs' %s examples are styled by web.css",
    async (id) => {
      const { text } = await call("get_component", { id });
      const section = text.slice(text.indexOf("## Examples from the ui-sdk docs"));
      expect(section).toContain("styled by the docs site alone");
      expect(section).toContain("min-h-0 flex-1 overflow-y-auto");
      expect(section).toContain("render={<Button");
      expect(section).toContain("CaretDownIcon");
    },
  );

  it.each([
    [{ id: "stepper" }, 'No component "stepper"'],
    [{ id: "select", settings: ["wrap"] }, "Unknown settings: wrap"],
    [{ id: "separator", settings: ["multiple"] }, "takes no settings"],
  ])("explains what is wrong with %o", async (args, message) => {
    const result = await call("get_component", args);
    expect(result).toStrictEqual(expect.objectContaining({ isError: true }));
    expect(result.text).toContain(message);
  });

  it("gives the setup with every stylesheet", async () => {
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
    ]) {
      expect(text).toContain(part);
    }
  });

  it.each(experiments.map(({ id }) => id))("gives %s with all its settings", async (id) => {
    const component = components.find((candidate) => candidate.id === id);
    const settings = component?.settings.map((setting) => setting.key);
    const result = await call("get_component", { id, settings });
    expect(result).toStrictEqual(expect.objectContaining({ isError: false }));
  });
});

const prompt = async (args: Record<string, string>) => {
  const client = await connect();
  const { messages } = await client.getPrompt({ name: "add_component", arguments: args });
  await client.close();
  const [message] = messages;
  return textContent.parse(message?.content).text;
};

describe("add_component prompt", () => {
  it("is offered with its arguments", async () => {
    const client = await connect();
    const { prompts } = await client.listPrompts();
    expect(prompts.map((item) => item.name)).toStrictEqual(["add_component"]);
    expect(prompts[0].arguments?.map((item) => [item.name, item.required])).toStrictEqual([
      ["id", true],
      ["settings", false],
    ]);
  });

  it("completes a component's id", async () => {
    const client = await connect();
    const { completion } = await client.complete({
      ref: { type: "ref/prompt", name: "add_component" },
      argument: { name: "id", value: "com" },
    });
    expect(completion.values).toStrictEqual(["combobox", "command"]);
  });

  it("completes the last setting key of the chosen component", async () => {
    const client = await connect();
    const complete = async (value: string, id = "select") => {
      const { completion } = await client.complete({
        ref: { type: "ref/prompt", name: "add_component" },
        argument: { name: "settings", value },
        context: { arguments: { id } },
      });
      return completion.values;
    };
    await expect(complete("mul")).resolves.toStrictEqual(["multiple"]);
    await expect(complete("multiple,re")).resolves.toStrictEqual([
      "multiple,readOnly",
      "multiple,required",
    ]);
    await expect(complete("required, re")).resolves.toStrictEqual(["required,readOnly"]);
    await expect(complete("mul", "separator")).resolves.toStrictEqual([]);
  });

  it("passes the settings on to the tool call", async () => {
    const text = await prompt({ id: "combobox", settings: "multiple, confirm" });
    expect(text).toContain('{"id":"combobox","settings":["multiple","confirm"]}');
    expect(text).toContain("usage code");
  });

  it("asks before reporting a ui-sdk bug", async () => {
    await expect(prompt({ id: "select" })).resolves.toContain(
      "offer to report it; file nothing before I say yes",
    );
  });

  it("warns about a component the lab never tried", async () => {
    await expect(prompt({ id: "separator" })).resolves.toContain("hasn't tried this component");
  });

  it.each([
    [{ id: "stepper" }, 'No component "stepper"'],
    [{ id: "select", settings: "wrap" }, "Unknown settings: wrap"],
  ])("refuses %o", async (args, message) => {
    await expect(prompt(args)).rejects.toThrow(message);
  });
});

describe("MCP catalog", () => {
  it("resolves every component and finds its docs page", () => {
    expect(() => components.map(({ path }) => collect([path]))).not.toThrow();
    const missing = components.flatMap(({ docs }) =>
      docs !== undefined && !existsSync(docs) ? [docs] : [],
    );
    expect(missing).toStrictEqual([]);
  });
});

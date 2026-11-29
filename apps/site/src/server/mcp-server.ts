import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { collect, components, switches } from "@/server/mcp-catalog";

const instructions = `A personal lab of ui-sdk components for React, styled like shadcn with Tailwind CSS 4.

To add a component to an app:
1. Call get_setup once for the styles, helpers and packages every component relies on.
2. Call list_components, then get_component for the one you need.
3. Copy the files, keeping their paths under the app's "@/" alias. Merge with files the app already has instead of overwriting them.
4. Read the ui-sdk docs installed in the app before changing how a component behaves.

A component marked "experimented" has notes verified by the lab's tests, which run in jsdom, not in a browser. One marked "wrapper only" is styled but its behaviour hasn't been tried in the lab: say so to the person.`;

const block = (language: string, code: string) => `\`\`\`${language}\n${code.trimEnd()}\n\`\`\``;

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

const fileBlocks = (files: { path: string; code: string }[]) =>
  files
    .map(({ path, code }) => `### ${path}\n\n${block(path.split(".").at(-1)!, code)}`)
    .join("\n\n");

const text = (value: string) => ({ content: [{ type: "text" as const, text: value }] });

const failure = (message: string) => ({ ...text(message), isError: true });

const viteConfig = `import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";

// Inside defineConfig, beside the plugins already there.
plugins: [tailwindcss()],
resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },`;

function setup() {
  const { files, packages } = collect(
    ["src/styles/global.css", "src/lib/cx.ts"],
    ["@ui-sdk/core", "@ui-sdk/react", "@tailwindcss/vite"],
  );
  return `# Setup

Needed once, before the first component.

The app needs React 19 or newer.

## 1. Install the packages

${list(packages)}

With a bundler other than Vite, replace \`@tailwindcss/vite\` with Tailwind's package for it.

## 2. Set up Tailwind and the \`@/\` alias

Skip what the app already has. In a Vite app, add to the config:

${block("ts", viteConfig)}

And to the \`compilerOptions\` that cover \`src\`, in \`tsconfig.app.json\` or \`tsconfig.json\`:

${block("json", `"paths": { "@/*": ["./src/*"] }`)}

## 3. Copy the files

${fileBlocks(files)}

## 4. Load the stylesheet

Import \`src/styles/global.css\` once, in the app's entry file: \`import "@/styles/global.css";\`. Without it the components have no styles.

${list([
  "In a new app, it replaces the starter stylesheet: remove that import, or its rules override these.",
  "In an app with its own global stylesheet, merge the two into one and import Tailwind once. Keep `@layer ui-sdk;` above that import. The app's tokens and base rules may clash with these: ask the person which to keep.",
  "It sets Geist as the font. To keep the app's fonts, remove the two `@fontsource-variable` imports and their packages, and set `--font-sans` and `--font-mono` in `@theme inline`.",
  "Dark mode applies under a `.dark` class on an ancestor.",
])}`;
}

function describe(id: string, enabled: string[]) {
  const component = components.find((candidate) => candidate.id === id);
  if (!component) {
    return failure(
      `No component "${id}". Ids: ${components.map((candidate) => candidate.id).join(", ")}.`,
    );
  }
  const { experiment, docs, path } = component;
  const available = switches(id);
  const unknown = enabled.filter((key) => !available.some((item) => item.key === key));
  if (unknown.length) {
    return failure(
      available.length
        ? `Unknown settings: ${unknown.join(", ")}. "${id}" takes: ${available.map((item) => item.key).join(", ")}.`
        : `"${id}" has no experiment, so it takes no settings.`,
    );
  }
  const settings = Object.fromEntries(enabled.map((key) => [key, true]));
  const usage = experiment?.code(settings);
  // The usage code may need a component or a package the wrapper doesn't.
  const { files, packages } = collect(
    [
      path,
      ...[...(usage ?? "").matchAll(/from "(@\/[^"]+)"/g)].map(
        (match) => `${match[1].replace("@/", "src/")}.tsx`,
      ),
    ],
    [
      "@ui-sdk/core",
      "@ui-sdk/react",
      ...(usage?.includes("@phosphor-icons/react") ? ["@phosphor-icons/react"] : []),
    ],
  );
  const sections = [
    `# ${experiment?.name ?? id}`,
    experiment
      ? "Status: experimented. The notes below are verified by the lab's tests, in jsdom."
      : "Status: wrapper only. It is styled, but its behaviour hasn't been tried in the lab.",
    docs && `ui-sdk docs, in the app once the packages are installed: ${docs}`,
    `## Packages\n\n${list(packages)}`,
    `## Files\n\n${fileBlocks(files)}`,
    usage && `## Usage\n\n${block("tsx", usage)}`,
    experiment && `## Notes\n\n${list(experiment.notes)}`,
    experiment &&
      `## Settings\n\nPass keys in \`settings\` to change the usage code.\n\n${list(available.map((item) => `\`${item.key}\` (${item.label}): ${item.description}`))}`,
    experiment &&
      `## Agent examples\n\nCalls to the \`createAgent\` bridge, usable in tests.\n\n${block(
        "json",
        JSON.stringify(experiment.examples, null, 2),
      )}`,
  ];
  return text(sections.filter(Boolean).join("\n\n"));
}

// One per request: a server holds a single connection.
function createServer() {
  const server = new McpServer({ name: "ui-lab", version: "0.1.0" }, { instructions });
  const annotations = { readOnlyHint: true, openWorldHint: false };

  server.registerTool(
    "list_components",
    {
      title: "List components",
      description: "Lists the lab's components and whether each one has been experimented with.",
      annotations,
    },
    () =>
      text(
        list(
          components.map(
            ({ id, experiment }) => `${id}: ${experiment ? "experimented" : "wrapper only"}`,
          ),
        ),
      ),
  );

  server.registerTool(
    "get_component",
    {
      title: "Get a component",
      description:
        "Returns a component's source files, packages and ui-sdk docs path. An experimented one also has usage code, verified notes, settings and agent examples.",
      inputSchema: {
        id: z.string().describe("An id from list_components, such as select."),
        settings: z
          .array(z.string())
          .optional()
          .describe("Setting keys to turn on in the usage code, such as multiple."),
      },
      annotations,
    },
    ({ id, settings }) => describe(id, settings ?? []),
  );

  server.registerTool(
    "get_setup",
    {
      title: "Get the setup",
      description:
        "Returns the requirements, packages, styles and helpers every component relies on.",
      annotations,
    },
    () => text(setup()),
  );

  return server;
}

export { createServer };

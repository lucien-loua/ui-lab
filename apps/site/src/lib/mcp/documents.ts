import type { Settings } from "@/lab/types";
import { collect, resolve, type Component } from "@/lib/mcp/catalog";

const block = (language: string, code: string) => `\`\`\`${language}\n${code.trimEnd()}\n\`\`\``;

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

const fileBlocks = (files: { path: string; code: string }[]) =>
  files
    .map(({ path, code }) => `### ${path}\n\n${block(path.split(".").at(-1)!, code)}`)
    .join("\n\n");

const viteConfig = `import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";

// Inside defineConfig, beside the plugins already there.
plugins: [tailwindcss()],
resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },`;

function setupDocument() {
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
  "A starter stylesheet, one the template created and the app hasn't changed since (like Vite's `index.css` and `App.css`), is replaced without asking: remove its imports and delete it, or its rules override these. Git history, when there is one, tells whether it changed.",
  "In an app with a stylesheet of its own, merge the two into one and import Tailwind once. Keep `@layer ui-sdk;` above that import. The app's tokens and base rules may clash with these: ask the person which to keep.",
  "It sets Geist as the font. To keep the app's fonts, remove the two `@fontsource-variable` imports and their packages, and set `--font-sans` and `--font-mono` in `@theme inline`.",
  "Dark mode applies under a `.dark` class on an ancestor.",
])}`;
}

function componentDocument(
  { id, path, docs, experiment, settings: available }: Component,
  settings: Settings,
) {
  const usage = experiment?.code(settings);
  // The usage code may need a component or a package the wrapper doesn't.
  const imported = [...(usage ?? "").matchAll(/from "(@\/[^"]+)"/g)].map((match) =>
    resolve(match[1]),
  );
  const { files, packages } = collect(
    [path, ...imported],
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
    experiment?.browserNotes &&
      `## Checked in a browser\n\nChecked by hand in Chromium with agent-browser, not by a test.\n\n${list(experiment.browserNotes)}`,
    experiment &&
      `## Settings\n\nPass keys in \`settings\` to change the usage code.\n\n${list(available.map((item) => `\`${item.key}\` (${item.label}): ${item.description}`))}`,
    experiment &&
      `## Agent examples\n\nCalls to the \`createAgent\` bridge, usable in tests.\n\n${block(
        "json",
        JSON.stringify(experiment.examples, null, 2),
      )}`,
  ];
  return sections.filter(Boolean).join("\n\n");
}

export { componentDocument, list, setupDocument };

import type { Settings } from "@/lab/types";
import { collect, resolve } from "@/lib/mcp/catalog";
import type { Component } from "@/lib/mcp/catalog";

const block = (language: string, code: string) => `\`\`\`${language}\n${code.trimEnd()}\n\`\`\``;

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

const fileBlocks = (files: { path: string; code: string }[]) =>
  files
    .map(({ path, code }) => `### ${path}\n\n${block(path.split(".").at(-1) ?? "", code)}`)
    .join("\n\n");

const themeScript = `<script>
  {
    const dark = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", dark.matches);
    apply();
    dark.addEventListener("change", apply);
  }
</script>`;

// The ui-sdk docs write their examples for @ui-sdk/core/web.css, which the lab doesn't load.
const fromTheDocs = list([
  'Their layout attributes, like `data-slot="stack"`, `"row"`, `"hint"`, `"grip"` and `"scroll"`, are styled by the docs site alone, and their `data-variant="solid"` and `"destructive"` by `@ui-sdk/core/web.css`, which this lab doesn\'t use. Here both render unstyled: lay out with Tailwind classes instead, like `flex flex-col gap-2` for a stack, `flex justify-end gap-2` for a row, and `min-h-0 flex-1 overflow-y-auto` for a scroll area. A decorative grip is an `aria-hidden` div with DrawerHandle\'s classes: `mx-auto h-1 w-24 shrink-0 rounded-full bg-muted`.',
  'For a button variant, render the lab\'s Button in the part, like `<DialogClose render={<Button variant="outline" />}>`. Get it with get_component `{"id":"button"}`.',
  "Their icons come from `lucide-react`; this lab uses `@phosphor-icons/react`. Most names match, like `XIcon` and `CheckIcon`, but not all: lucide's `ChevronDownIcon` is Phosphor's `CaretDownIcon`. Other ui-sdk parts an example imports, like Field or Input, belong to that example only: add them when the app needs them, from this lab.",
  'An icon-only part, like a Close button, needs an `aria-label` and a place: `render={<Button variant="ghost" size="icon-sm" className="absolute inset-e-3 top-3" />}` puts it in the top corner of a dialog with `p-4`.',
]);

const viteConfig = `import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";

// Inside defineConfig, beside the plugins already there.
plugins: [tailwindcss()],
resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },`;

const setupDocument = () => {
  const { files, packages } = collect(
    ["src/styles/global.css", "src/lib/cx.ts"],
    ["@ui-sdk/core", "@ui-sdk/react", "@tailwindcss/vite"],
  );
  return `# Setup

Needed once, before the first component.

The app needs React 19 or newer.

## 1. Install the packages

${list(packages)}

With a bundler other than Vite, replace \`@tailwindcss/vite\` with Tailwind's package for it. \`tailwindcss\` and \`@tailwindcss/vite\` only run at build time: put them where the app keeps its build tools. With no rule in the app, \`dependencies\` is fine, as in Tailwind's own guide. The others, fonts included, are used by the app at runtime: \`dependencies\`.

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
  "The same goes for a starter page the app hasn't changed, like Vite's `App.tsx` and its demo: the component can take the demo's place. A page the app changed is the person's: add to it.",
  "In an app with a stylesheet of its own, merge the two into one and import Tailwind once. Keep `@layer ui-sdk;` above that import. The app's tokens and base rules may clash with these: ask the person which to keep.",
  "It sets Geist as the font. To keep the app's fonts, remove the two `@fontsource-variable` imports and their packages, and set `--font-sans` and `--font-mono` in `@theme inline`.",
  "Dark mode applies under a `.dark` class on an ancestor; the styles don't read `prefers-color-scheme`. When the app followed the system theme, as Vite's starter stylesheet does, keep that with a script in `index.html`'s `<head>`, which runs before the first paint:",
])}

${block("html", themeScript)}`;
};

const componentDocument = (
  { id, path, docs, experiment, settings: available, uses }: Component,
  settings: Settings,
) => {
  const usage = experiment?.code(settings);
  // The usage code may need a component or a package the wrapper doesn't.
  const imported = [...(usage ?? "").matchAll(/from "(?<specifier>@\/[^"]+)"/gu)].flatMap(
    ({ groups }) => {
      const specifier = groups?.specifier;
      return specifier === undefined ? [] : [resolve(specifier)];
    },
  );
  const { files, packages } = collect(
    [path, ...uses, ...imported],
    [
      "@ui-sdk/core",
      "@ui-sdk/react",
      ...(usage?.includes("@phosphor-icons/react") === true ? ["@phosphor-icons/react"] : []),
    ],
  );
  const sections = [
    `# ${experiment?.name ?? id}`,
    experiment
      ? "Status: experimented. The notes below are verified by the lab's tests, in jsdom."
      : "Status: wrapper only. It is styled, but its behaviour hasn't been tried in the lab.",
    docs !== undefined && `ui-sdk docs, in the app once the packages are installed: ${docs}`,
    `## Packages\n\n${list(packages)}`,
    `## Files\n\n${fileBlocks(files)}`,
    usage !== undefined && `## Usage\n\n${block("tsx", usage)}`,
    docs !== undefined && `## Examples from the ui-sdk docs\n\n${fromTheDocs}`,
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
};

export { componentDocument, list, setupDocument };

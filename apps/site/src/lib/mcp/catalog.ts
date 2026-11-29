import manifest from "../../../package.json";
import { experiments } from "@/lab/experiments";
import { guards } from "@/lab/guards";
import type { Control, Experiment } from "@/lab/types";

// The real files, inlined at build time: a Worker has no file system to read them from.
const modules = import.meta.glob<string>(
  ["/src/components/**/*.tsx", "/src/lib/*.ts", "/src/styles/*.css"],
  { query: "?raw", import: "default", eager: true },
);

const sources = new Map(Object.entries(modules).map(([path, code]) => [path.slice(1), code]));

type Component = {
  id: string;
  path: string;
  docs?: string;
  experiment?: Experiment;
  settings: Control[];
};

// Built from other components, so ui-sdk has no page for it.
const undocumented = new Set(["sidebar"]);

const rtl = { key: "rtl", label: 'dir="rtl"', description: "Reads right to left." };

const components: Component[] = [...sources.keys()]
  .flatMap((path) => /^src\/components\/ui\/(.+)\.tsx$/.exec(path)?.[1] ?? [])
  .sort()
  .map((id) => {
    const experiment = experiments.find((candidate) => candidate.id === id);
    return {
      id,
      path: `src/components/ui/${id}.tsx`,
      docs: undocumented.has(id)
        ? undefined
        : `node_modules/@ui-sdk/react/docs/components/${id}.md`,
      experiment,
      settings: experiment ? [...experiment.controls, ...guards, rtl] : [],
    };
  });

const versions: Record<string, string> = {
  ...manifest.devDependencies,
  ...manifest.dependencies,
};

function resolve(specifier: string) {
  const base = specifier.replace("@/", "src/");
  const path = [`${base}.tsx`, `${base}.ts`].find((candidate) => sources.has(candidate));
  if (!path) throw new Error(`The MCP catalog doesn't hold ${specifier}.`);
  return path;
}

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

function collect(entries: string[], extraPackages: string[] = []) {
  const paths = new Set(entries);
  const packages = new Set(extraPackages);
  // A Set's iteration also visits what is added during it.
  for (const path of paths) {
    const code = sources.get(path);
    if (code === undefined) throw new Error(`The MCP catalog doesn't hold ${path}.`);
    const imports = path.endsWith(".css")
      ? /^@import "([^"]+)"/gm
      : /^(?:import|export)\s(?:[^"']*?\sfrom\s)?["']([^"']+)["']/gm;
    for (const [, specifier] of code.matchAll(imports)) {
      if (specifier.startsWith("@/")) paths.add(resolve(specifier));
      else if (specifier.startsWith("./")) {
        paths.add(path.replace(/[^/]+$/, specifier.slice(2)));
      } else packages.add(packageName(specifier));
    }
  }
  return {
    files: [...paths].map((path) => ({ path, code: sources.get(path)! })),
    packages: [...packages]
      .filter((name) => name !== "react" && name !== "react-dom")
      .sort()
      .map((name) => {
        const version = versions[name];
        if (!version) throw new Error(`package.json doesn't list ${name}.`);
        return `${name}@${version}`;
      }),
  };
}

export { collect, components, resolve };
export type { Component };

import manifest from "../../package.json";
import { experiments } from "@/lab/experiments";
import { guards } from "@/lab/guards";

// The real files, inlined at build time: a Worker has no file system to read them from.
const sources = import.meta.glob<string>(
  ["../components/**/*.tsx", "../lib/*.ts", "../styles/*.css"],
  { query: "?raw", import: "default", eager: true },
);

const files = new Map(
  Object.entries(sources).map(([path, code]) => [path.replace("../", "src/"), code]),
);

// Built from other components, so ui-sdk has no page for it.
const undocumented = new Set(["sidebar"]);

const components = [...files.keys()]
  .flatMap((path) => /^src\/components\/ui\/(.+)\.tsx$/.exec(path)?.[1] ?? [])
  .sort()
  .map((id) => {
    const experiment = experiments.find((candidate) => candidate.id === id);
    return {
      id,
      experiment,
      path: `src/components/ui/${id}.tsx`,
      docs: undocumented.has(id)
        ? undefined
        : `node_modules/@ui-sdk/react/docs/components/${id}.md`,
    };
  });

const switches = (id: string) => {
  const experiment = components.find((component) => component.id === id)?.experiment;
  if (!experiment) return [];
  return [
    ...experiment.controls,
    ...guards,
    { key: "rtl", label: 'dir="rtl"', description: "Reads right to left." },
  ];
};

function resolve(specifier: string) {
  const base = specifier.replace("@/", "src/");
  const path = [`${base}.tsx`, `${base}.ts`].find((candidate) => files.has(candidate));
  if (!path) throw new Error(`The MCP catalog doesn't hold ${specifier}.`);
  return path;
}

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

const versions: Record<string, string> = {
  ...manifest.devDependencies,
  ...manifest.dependencies,
};

// Follows the imports of the given files, to everything an app has to copy and install.
function collect(entries: string[], extraPackages: string[] = []) {
  const paths = new Set(entries);
  const packages = new Set(extraPackages);
  // A Set's iteration also visits what is added during it.
  for (const path of paths) {
    const code = files.get(path);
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
    files: [...paths].map((path) => ({ path, code: files.get(path)! })),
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

export { collect, components, switches };

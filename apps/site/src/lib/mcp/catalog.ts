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

interface Component {
  id: string;
  path: string;
  docs?: string;
  experiment?: Experiment;
  settings: Control[];
  // Files it is used with but doesn't import.
  uses: string[];
}

// The lab's own pieces, built from other components. ui-sdk has no component of that name, so
// the lab doesn't offer them.
const internal = new Set(["sidebar"]);

// A date picker's popup is built from the calendar's parts, which the app imports from the calendar,
// and its field is an input group.
const usedWith: Record<string, string[]> = {
  "date-picker": ["src/components/ui/calendar.tsx", "src/components/ui/input.tsx"],
};

const rtl = { key: "rtl", label: 'dir="rtl"', description: "Reads right to left." };

const components: Component[] = [...sources.keys()]
  .flatMap((path) => /^src\/components\/ui\/(?<id>.+)\.tsx$/u.exec(path)?.groups?.id ?? [])
  .filter((id) => !internal.has(id))
  .toSorted()
  .map((id) => {
    const experiment = experiments.find((candidate) => candidate.id === id);
    return {
      id,
      path: `src/components/ui/${id}.tsx`,
      docs: `node_modules/@ui-sdk/react/docs/components/${id}.md`,
      experiment,
      settings: experiment ? [...experiment.controls, ...guards, rtl] : [],
      uses: usedWith[id] ?? [],
    };
  });

const versions: Record<string, string> = {
  ...manifest.devDependencies,
  ...manifest.dependencies,
};

const resolve = (specifier: string) => {
  const base = specifier.replace("@/", "src/");
  const path = [`${base}.tsx`, `${base}.ts`].find((candidate) => sources.has(candidate));
  if (path === undefined) {
    throw new Error(`The MCP catalog doesn't hold ${specifier}.`);
  }
  return path;
};

const packageName = (specifier: string) =>
  specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");

const collect = (entries: string[], extraPackages: string[] = []) => {
  const paths = new Set(entries);
  const packages = new Set(extraPackages);
  const files: { path: string; code: string }[] = [];
  // A Set's iteration also visits what is added during it.
  for (const path of paths) {
    const code = sources.get(path);
    if (code === undefined) {
      throw new Error(`The MCP catalog doesn't hold ${path}.`);
    }
    files.push({ path, code });
    const imports = path.endsWith(".css")
      ? /^@import "(?<specifier>[^"]+)"/gmu
      : /^(?:import|export)\s(?:[^"']*?\sfrom\s)?["'](?<specifier>[^"']+)["']/gmu;
    for (const { groups } of code.matchAll(imports)) {
      const specifier = groups?.specifier;
      if (specifier === undefined) {
        continue;
      }
      if (specifier.startsWith("@/")) {
        paths.add(resolve(specifier));
      } else if (specifier.startsWith("./")) {
        paths.add(path.replace(/[^/]+$/u, specifier.slice(2)));
      } else {
        packages.add(packageName(specifier));
      }
    }
  }
  return {
    files,
    packages: [...packages]
      .filter((name) => name !== "react" && name !== "react-dom")
      .toSorted()
      .map((name) => {
        const version = versions[name];
        if (!version) {
          throw new Error(`package.json doesn't list ${name}.`);
        }
        return `${name}@${version}`;
      }),
  };
};

export { collect, components, resolve };
export type { Component };

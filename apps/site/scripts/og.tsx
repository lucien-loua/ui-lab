import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const root = path.join(import.meta.dirname, "..");
const output = path.join(root, "public", "og");
const fonts = path.join(root, "node_modules", "@fontsource");

const ink = "#0a0a0a";
const muted = "#737373";
const faint = "#a3a3a3";
const edge = "#d4d4d4";
const guide = "#c8c8c8";
const accent = "#2563eb";

const font = async (family: string, file: string, weight: 400 | 500) => ({
  name: family,
  data: await readFile(path.join(fonts, file)),
  weight,
  style: "normal" as const,
});

const loadFonts = async () => [
  await font("Geist", "geist/files/geist-latin-400-normal.woff", 400),
  await font("Geist", "geist/files/geist-latin-500-normal.woff", 500),
  await font("Geist Mono", "geist-mono/files/geist-mono-latin-400-normal.woff", 400),
  await font("Geist Mono", "geist-mono/files/geist-mono-latin-500-normal.woff", 500),
];

const Logo = () => (
  <svg width="166" height="46" viewBox="7 3.5 304 84" fill="none">
    <path
      d="M7 3.64H22.08V55.724C22.08 67.904 28.692 74.284 40.988 74.284C53.284 74.284 59.896 67.904 59.896 55.724V3.64H74.976V56.188C74.976 76.372 62.448 87.392 40.988 87.392C19.528 87.392 7 76.372 7 56.188V3.64ZM130.894 3.64V16.748H117.67V72.892H131.59V86H88.5544V72.892H102.59V16.748H89.2504V3.64H130.894Z"
      fill={ink}
    />
    <rect x="153" y="7.5" width="154" height="75" rx="37.5" stroke={ink} strokeWidth="8" />
    <path
      d="M170.26 67.05L170.26 23.45L179.594 23.45L179.594 64.532L174.436 59.19L199.675 59.19L199.675 67.05ZM204.552 67.05L220.273 23.45L231.326 23.45L247.047 67.05L237.344 67.05L234.151 57.777L217.387 57.777L214.193 67.05ZM220.027 50.101L231.572 50.101L225.8 33.275ZM254.246 67.05L254.246 23.45L271.194 23.45Q279.3 23.45 283.599 26.305Q287.898 29.161 287.898 35.302Q287.898 38.004 286.792 40Q285.687 41.995 283.568 43.162Q281.45 44.329 278.441 44.575L278.441 44.452Q283.906 44.82 286.823 47.614Q289.74 50.408 289.74 55.014Q289.74 61.093 285.472 64.072Q281.204 67.05 273.282 67.05ZM263.58 59.435L272.852 59.435Q276.23 59.435 278.287 58.054Q280.344 56.672 280.344 53.909Q280.344 51.145 278.287 49.702Q276.23 48.259 272.852 48.259L263.58 48.259ZM263.58 41.504L270.949 41.504Q274.388 41.504 276.445 40.153Q278.502 38.802 278.502 36.284Q278.502 33.582 276.506 32.324Q274.51 31.065 270.949 31.065L263.58 31.065Z"
      fill={ink}
    />
  </svg>
);

const tones = {
  plain: { border: edge, background: "#ffffff", color: ink },
  danger: { border: "#fecaca", background: "#fef2f2", color: "#dc2626" },
  solid: { border: ink, background: ink, color: "#ffffff" },
};

const Button = ({ label, tone }: { label: string; tone: keyof typeof tones }) => (
  <div
    style={{
      display: "flex",
      fontFamily: "Geist Mono",
      fontSize: 15,
      padding: "8px 12px",
      border: `1px solid ${tones[tone].border}`,
      background: tones[tone].background,
      color: tones[tone].color,
    }}
  >
    {label}
  </div>
);

const Callout = ({
  number,
  label,
  from,
  top,
  highlighted,
}: {
  number: number;
  label: string;
  from: number;
  top: number;
  highlighted: boolean;
}) => {
  const color = highlighted ? accent : ink;
  return (
    <div
      style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 1200, height: 630 }}
    >
      <div
        style={{
          position: "absolute",
          left: from - 3,
          top: top - 3,
          width: 6,
          height: 6,
          borderRadius: 3,
          background: ink,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: from,
          top,
          width: 970 - from,
          height: 1,
          background: color,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 972,
          top: top - 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontFamily: "Geist Mono",
          fontSize: 15,
          color,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            background: color,
            color: "#ffffff",
            fontSize: 13,
          }}
        >
          {String(number)}
        </div>
        {label}
      </div>
    </div>
  );
};

const Diagram = () => (
  <div style={{ display: "flex", position: "absolute", left: 0, top: 0, width: 1200, height: 630 }}>
    <div
      style={{
        position: "absolute",
        left: 580,
        top: 0,
        width: 0,
        height: 630,
        borderLeft: `1px dashed ${guide}`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 940,
        top: 0,
        width: 0,
        height: 630,
        borderLeft: `1px dashed ${guide}`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 580,
        top: 92,
        display: "flex",
        fontFamily: "Geist Mono",
        fontSize: 12,
        letterSpacing: 1,
        color: faint,
      }}
    >
      ALERT DIALOG · BENCH
    </div>
    <div
      style={{
        position: "absolute",
        left: 580,
        top: 120,
        width: 360,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        padding: "22px 22px 20px",
        background: "#ffffff",
        border: `1px solid ${edge}`,
      }}
    >
      <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 19, fontWeight: 500 }}>
        Delete project
      </div>
      <div
        style={{
          display: "flex",
          marginTop: 8,
          fontFamily: "Geist Mono",
          fontSize: 14,
          lineHeight: 1.5,
          color: muted,
        }}
      >
        This permanently deletes the project and its files.
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 18 }}>
        <Button label="Cancel" tone="plain" />
        <Button label="Delete forever" tone="danger" />
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 580,
        top: 330,
        width: 360,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        padding: "16px 18px",
        background: "#ffffff",
        border: `1px solid ${ink}`,
      }}
    >
      <div style={{ display: "flex", fontFamily: "Geist Mono", fontSize: 14, lineHeight: 1.5 }}>
        The agent wants to press Delete forever.
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <Button label="Refuse" tone="plain" />
        <Button label="Allow" tone="solid" />
      </div>
    </div>
    <Callout number={1} label="snapshot()" from={940} top={140} highlighted={false} />
    <Callout number={2} label="act()" from={912} top={251} highlighted />
    <Callout number={3} label="data-agent-confirm" from={760} top={419} highlighted={false} />
  </div>
);

const Card = ({ title, description }: { title: string; description: string | null }) => (
  <div
    style={{
      display: "flex",
      position: "relative",
      width: 1200,
      height: 630,
      background: "#f7f7f7",
      color: ink,
      fontFamily: "Geist",
    }}
  >
    <Diagram />
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 64,
        width: 500,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Logo />
      <div
        style={{
          display: "flex",
          marginTop: description === null ? 100 : 92,
          width: description === null ? 520 : 480,
          fontSize: description === null ? 48 : 64,
          fontWeight: 500,
          letterSpacing: description === null ? -2.2 : -2.9,
          lineHeight: 1.05,
        }}
      >
        {title}
      </div>
      {description === null ? null : (
        <div
          style={{ display: "flex", marginTop: 24, fontSize: 24, lineHeight: 1.35, color: muted }}
        >
          {description}
        </div>
      )}
    </div>
  </div>
);

const pattern = /^\s*id: "(?<id>[^"]+)",\s*\n\s*name: "(?<name>[^"]+)",/mu;

const readExperiments = async () => {
  const folder = path.join(root, "src", "lab", "experiments");
  const entries = await readdir(folder, { withFileTypes: true });
  const found = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const source = await readFile(path.join(folder, entry.name, "index.tsx"), "utf-8");
        const match = pattern.exec(source);
        if (match?.groups === undefined) {
          throw new Error(`No id and name in ${entry.name}/index.tsx`);
        }
        return { id: match.groups.id, name: match.groups.name };
      }),
  );
  return found.toSorted((a, b) => a.id.localeCompare(b.id));
};

const render = async (
  file: string,
  card: React.ReactNode,
  options: Awaited<ReturnType<typeof loadFonts>>,
) => {
  const svg = await satori(card, { width: 1200, height: 630, fonts: options });
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
  await writeFile(path.join(output, file), png);
};

const main = async () => {
  const loaded = await loadFonts();
  const experiments = await readExperiments();
  await mkdir(output, { recursive: true });
  await render(
    "home.png",
    <Card title="See how each component behaves for you and for an AI agent." description={null} />,
    loaded,
  );
  await Promise.all(
    experiments.map(async (experiment) => {
      await render(
        `${experiment.id}.png`,
        <Card title={experiment.name} description="How it behaves for you and for an AI agent." />,
        loaded,
      );
    }),
  );
  console.log(`og: ${experiments.length + 1} images in public/og`);
};

await main();

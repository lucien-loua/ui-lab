import { z } from "zod";
import { readWidth } from "@/lab/lib/width";
import type { Settings } from "@/lab/types";

const tabs = z.enum(["settings", "agent", "code"]);
const panels = z.enum(["console", "journal"]);
const modes = z.enum(["act", "query"]);
const policies = z.enum(["allow", "ask", "refuse"]);

type Tab = z.infer<typeof tabs>;
type Panel = z.infer<typeof panels>;
type Mode = z.infer<typeof modes>;
type Policy = z.infer<typeof policies>;

interface View {
  tab: Tab;
  panel: Panel;
  mode: Mode;
  policy: Policy;
}

type LabSearch = Partial<View> & { on?: string; width?: number };

const defaultView: View = { tab: "settings", panel: "console", mode: "act", policy: "allow" };

const pick = <Value>(schema: z.ZodType<Value>, value: unknown) => schema.safeParse(value).data;

const isTab = (value: unknown): value is Tab => tabs.safeParse(value).success;
const isPanel = (value: unknown): value is Panel => panels.safeParse(value).success;
const isMode = (value: unknown): value is Mode => modes.safeParse(value).success;
const isPolicy = (value: unknown): value is Policy => policies.safeParse(value).success;

const readSearch = (search: Record<string, unknown>): LabSearch => ({
  on: typeof search.on === "string" && search.on !== "" ? search.on : undefined,
  width: readWidth(search.width) ?? undefined,
  tab: pick(tabs, search.tab),
  panel: pick(panels, search.panel),
  mode: pick(modes, search.mode),
  policy: pick(policies, search.policy),
});

const readView = ({ tab, panel, mode, policy }: LabSearch): View => ({
  tab: tab ?? defaultView.tab,
  panel: panel ?? defaultView.panel,
  mode: mode ?? defaultView.mode,
  policy: policy ?? defaultView.policy,
});

const readSettings = (on: string | undefined): Settings =>
  Object.fromEntries((on?.split(",") ?? []).map((key) => [key, true]));

const writeSettings = (settings: Settings) => {
  const enabled = Object.keys(settings).filter((key) => settings[key]);
  return enabled.length > 0 ? enabled.join(",") : undefined;
};

const changeSettings = (search: LabSearch, changes: Settings): LabSearch => ({
  ...search,
  on: writeSettings({ ...readSettings(search.on), ...changes }),
});

const resetSetup = (search: LabSearch): LabSearch => ({
  ...search,
  on: undefined,
  width: undefined,
});

export {
  changeSettings,
  defaultView,
  isMode,
  isPanel,
  isPolicy,
  isTab,
  readSearch,
  readSettings,
  readView,
  resetSetup,
};
export type { LabSearch, Mode, Policy, View };

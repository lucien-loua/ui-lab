import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useEffect, useState } from "react";
import { createResizableController } from "@/components/ui/resizable";
import {
  useBridge,
  type Bridge,
  type Entry,
  type Pending,
  type Policy,
} from "@/lab/agent/use-bridge";
import type { Experiment, Settings } from "@/lab/types";

type Setup = { settings: Settings; width: number | null };

type LabState = Setup & {
  policy: Policy;
  pending: Pending | null;
  snapshot: Bridge["snapshot"];
  journal: Entry[];
  webmcp: boolean | null;
  panelOpen: boolean;
};

type LabActions = Pick<
  Bridge,
  "act" | "query" | "log" | "refresh" | "setPolicy" | "clearJournal"
> & {
  setSetup: (setup: Setup) => void;
  resetSetup: () => void;
  togglePanel: () => void;
  closePanel: () => void;
  // The panel group calls it once a resize ends, to keep `panelOpen` true to the layout.
  syncPanel: () => void;
};

type LabMeta = {
  experiment: Experiment;
  rows: ReturnType<typeof createResizableController>;
};

// What the parts of the lab rely on. Only the provider knows where any of it lives.
type LabValue = { state: LabState; actions: LabActions; meta: LabMeta };

const panel = "lab-panel";

const LabContext = createContext<LabValue | null>(null);

function useLab() {
  const value = use(LabContext);
  if (!value) throw new Error("Lab parts need a LabProvider.");
  return value;
}

function LabProvider({
  experiment,
  settings,
  width,
  onSetupChange,
  children,
}: Setup & {
  experiment: Experiment;
  onSetupChange: (setup: Setup) => void;
  children: React.ReactNode;
}) {
  const bridge = useBridge(JSON.stringify([settings, width]));
  const [rows] = useState(createResizableController);
  const [panelOpen, setPanelOpen] = useState(true);

  const syncPanel = () => setPanelOpen(!rows.isCollapsed(panel));
  const togglePanel = () => {
    if (rows.isCollapsed(panel)) rows.expand(panel);
    else rows.collapse(panel);
  };
  const resetSetup = () => onSetupChange({ settings: {}, width: null });

  // A saved layout is restored without a change event.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPanelOpen(!rows.isCollapsed(panel)));
    return () => cancelAnimationFrame(frame);
  }, [rows]);
  // Bound here: the parts that offer these actions can be closed.
  useShortcut("mod+alt+r", resetSetup, { description: "Reset settings" });
  useShortcut("mod+j", togglePanel, { description: "Toggle panel" });

  const { snapshot, journal, policy, pending, webmcp } = bridge;
  const { act, query, log, refresh, setPolicy, clearJournal } = bridge;

  return (
    <LabContext
      value={{
        state: { settings, width, snapshot, journal, policy, pending, webmcp, panelOpen },
        actions: {
          act,
          query,
          log,
          refresh,
          setPolicy,
          clearJournal,
          setSetup: onSetupChange,
          resetSetup,
          togglePanel,
          closePanel: () => rows.collapse(panel),
          syncPanel,
        },
        meta: { experiment, rows },
      }}
    >
      {children}
    </LabContext>
  );
}

export { LabProvider, useLab };
export type { Setup };

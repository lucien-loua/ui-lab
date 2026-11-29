import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { createResizableController } from "@/components/ui/resizable";
import { useBridge } from "@/lab/agent/use-bridge";
import type { Bridge, Entry, Pending, Policy } from "@/lab/agent/use-bridge";
import type { Experiment, Settings } from "@/lab/types";
import { outsideTypeahead } from "@/lib/outside-typeahead";

interface Setup {
  settings: Settings;
  width: number | null;
}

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

interface LabMeta {
  experiment: Experiment;
  rows: ReturnType<typeof createResizableController>;
}

// What the parts of the lab rely on. Only the provider knows where any of it lives.
interface LabValue {
  state: LabState;
  actions: LabActions;
  meta: LabMeta;
}

const panel = "lab-panel";

const LabContext = createContext<LabValue | null>(null);

const useLab = () => {
  const value = use(LabContext);
  if (!value) {
    throw new Error("Lab parts need a LabProvider.");
  }
  return value;
};

const LabProvider = ({
  experiment,
  settings,
  width,
  onSetupChange,
  children,
}: Setup & {
  experiment: Experiment;
  onSetupChange: (setup: Setup) => void;
  children: React.ReactNode;
}) => {
  const bridge = useBridge();
  const rows = useMemo(() => createResizableController(), []);
  const [panelOpen, setPanelOpen] = useState(true);

  const syncPanel = useCallback(() => {
    setPanelOpen(!rows.isCollapsed(panel));
  }, [rows]);
  const togglePanel = useCallback(() => {
    if (rows.isCollapsed(panel)) {
      rows.expand(panel);
    } else {
      rows.collapse(panel);
    }
  }, [rows]);
  const closePanel = useCallback(() => {
    rows.collapse(panel);
  }, [rows]);
  const resetSetup = useCallback(() => {
    onSetupChange({ settings: {}, width: null });
  }, [onSetupChange]);

  // A saved layout is restored without a change event.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPanelOpen(!rows.isCollapsed(panel));
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [rows]);
  // Bound here: the parts that offer these actions can be closed.
  useShortcut("shift+r", resetSetup, { description: "Reset settings", when: outsideTypeahead });
  useShortcut("mod+j", togglePanel, { description: "Toggle panel" });

  const { snapshot, journal, policy, pending, webmcp } = bridge;
  const { act, query, log, refresh, setPolicy, clearJournal } = bridge;

  const value = useMemo<LabValue>(
    () => ({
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
        closePanel,
        syncPanel,
      },
      meta: { experiment, rows },
    }),
    [
      settings,
      width,
      snapshot,
      journal,
      policy,
      pending,
      webmcp,
      panelOpen,
      act,
      query,
      log,
      refresh,
      setPolicy,
      clearJournal,
      onSetupChange,
      resetSetup,
      togglePanel,
      closePanel,
      syncPanel,
      experiment,
      rows,
    ],
  );

  return <LabContext value={value}>{children}</LabContext>;
};

export { LabProvider, useLab };
export type { Setup };

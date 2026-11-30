import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { createResizableController } from "@/components/ui/resizable";
import { readSavedLayout } from "@/lib/site/saved-layout";
import { useBridge } from "@/lab/agent/use-bridge";
import type { Bridge, Entry, Pending, Policy } from "@/lab/agent/use-bridge";
import type { Experiment, Settings } from "@/lab/types";
import { outsideTypeahead } from "@/lib/site/outside-typeahead";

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
  previewWidth: (width: number) => void;
  resetSetup: () => void;
  togglePanel: () => void;
  closePanel: () => void;
  syncPanel: () => void;
};

interface LabMeta {
  experiment: Experiment;
  rows: ReturnType<typeof createResizableController>;
}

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
  width: savedWidth,
  onSetupChange,
  children,
}: Setup & {
  experiment: Experiment;
  onSetupChange: (setup: Setup) => void;
  children: React.ReactNode;
}) => {
  const bridge = useBridge();
  const rows = useMemo(() => createResizableController(), []);
  const [panelOpen, setPanelOpen] = useState(
    () => readSavedLayout("lab-rows", ["lab-main", "lab-panel"])?.[1] !== 0,
  );
  const [preview, setPreview] = useState<number | null>(null);
  const [previewOver, setPreviewOver] = useState(savedWidth);
  if (previewOver !== savedWidth) {
    setPreviewOver(savedWidth);
    setPreview(null);
  }
  const width = preview ?? savedWidth;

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

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPanelOpen(!rows.isCollapsed(panel));
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [rows]);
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
        previewWidth: setPreview,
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
      setPreview,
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

import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { createResizableController } from "@/components/ui/resizable";
import { readSavedLayout } from "@/lib/site/saved-layout";
import { useBridge } from "@/lab/agent/use-bridge";
import type { Bridge, Entry } from "@/lab/agent/use-bridge";
import { changeSettings, readSettings, readView, resetSetup } from "@/lab/lib/search";
import type { LabSearch, View } from "@/lab/lib/search";
import type { Experiment, Settings } from "@/lab/types";
import { outsideTypeahead } from "@/lib/site/outside-typeahead";

type LabState = View & {
  settings: Settings;
  width: number | null;
  pending: Bridge["pending"];
  snapshot: Bridge["snapshot"];
  journal: Entry[];
  webmcp: boolean | null;
  panelOpen: boolean;
};

type LabActions = Pick<Bridge, "act" | "query" | "log" | "refresh" | "answer" | "clearJournal"> & {
  setView: (changes: Partial<View>) => void;
  setSettings: (changes: Settings) => void;
  setWidth: (width: number | null) => void;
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
  search,
  onSearchChange,
  children,
}: {
  experiment: Experiment;
  search: LabSearch;
  onSearchChange: (change: (current: LabSearch) => LabSearch) => void;
  children: React.ReactNode;
}) => {
  const { tab, panel: panelTab, mode, policy } = readView(search);
  const { on } = search;
  const settings = useMemo(() => readSettings(on), [on]);
  const savedWidth = search.width ?? null;
  const bridge = useBridge(policy);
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
  const setView = useCallback(
    (changes: Partial<View>) => {
      onSearchChange((current) => ({ ...current, ...changes }));
    },
    [onSearchChange],
  );
  const setSettings = useCallback(
    (changes: Settings) => {
      onSearchChange((current) => changeSettings(current, changes));
    },
    [onSearchChange],
  );
  const setWidth = useCallback(
    (next: number | null) => {
      onSearchChange((current) => ({ ...current, width: next ?? undefined }));
    },
    [onSearchChange],
  );
  const reset = useCallback(() => {
    onSearchChange(resetSetup);
  }, [onSearchChange]);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPanelOpen(!rows.isCollapsed(panel));
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [rows]);
  useShortcut("shift+r", reset, { description: "Reset settings", when: outsideTypeahead });
  useShortcut("mod+j", togglePanel, { description: "Toggle panel" });

  const { snapshot, journal, pending, webmcp } = bridge;
  const { act, query, log, refresh, answer, clearJournal } = bridge;

  const value = useMemo<LabValue>(
    () => ({
      state: {
        settings,
        width,
        tab,
        panel: panelTab,
        mode,
        policy,
        snapshot,
        journal,
        pending,
        webmcp,
        panelOpen,
      },
      actions: {
        act,
        query,
        log,
        refresh,
        answer,
        clearJournal,
        setView,
        setSettings,
        setWidth,
        previewWidth: setPreview,
        resetSetup: reset,
        togglePanel,
        closePanel,
        syncPanel,
      },
      meta: { experiment, rows },
    }),
    [
      settings,
      width,
      tab,
      panelTab,
      mode,
      policy,
      snapshot,
      journal,
      pending,
      webmcp,
      panelOpen,
      act,
      query,
      log,
      refresh,
      answer,
      clearJournal,
      setView,
      setSettings,
      setWidth,
      setPreview,
      reset,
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

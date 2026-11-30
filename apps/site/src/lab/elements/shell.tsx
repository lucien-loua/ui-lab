import { useMemo } from "react";
import { SidebarInset, SidebarProvider } from "@/components/sidebar";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";
import { layoutStorage, readSavedLayout, useFirstSize } from "@/lib/site/saved-layout";
import { useLab } from "@/lab/context";
import { BenchView } from "@/lab/elements/bench";
import { Console } from "@/lab/elements/console";
import { Explorer } from "@/lab/elements/explorer";
import { LabHeader } from "@/lab/elements/header";
import { Inspector } from "@/lab/elements/inspector";

const panelSize = "320px";

const LabShell = () => {
  const { actions, meta } = useLab();
  const savedPanel = useMemo(() => readSavedLayout("lab-rows", ["lab-main", "lab-panel"])?.[1], []);
  const firstSize = useFirstSize(savedPanel, panelSize);
  return (
    <SidebarProvider>
      <Explorer current={meta.experiment.id} />
      <SidebarInset>
        <LabHeader />
        <Resizable
          orientation="vertical"
          controller={meta.rows}
          autoSaveId="lab-rows"
          storage={layoutStorage}
          snapPoints={[25, 50, 75]}
          onLayoutCommit={() => {
            actions.syncPanel();
          }}
          className="min-h-0 flex-1 rounded-none border-0 inset-ring-0"
        >
          <ResizablePanel id="lab-main" minSize="160px">
            <BenchView />
          </ResizablePanel>
          <ResizableHandle
            aria-label="Resize panel"
            data-agent-hidden
            onReset={() => {
              meta.rows.resize("lab-panel", panelSize);
            }}
          />
          <ResizablePanel
            id="lab-panel"
            defaultSize={firstSize}
            minSize="120px"
            collapsible
            className="relative overflow-hidden"
          >
            <Console />
          </ResizablePanel>
        </Resizable>
      </SidebarInset>
      <Inspector />
    </SidebarProvider>
  );
};

export { LabShell };

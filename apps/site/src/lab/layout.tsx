import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { BenchView } from "@/lab/bench";
import { useLab } from "@/lab/context";
import { ExperimentsSidebar } from "@/lab/experiments-sidebar";
import { LabHeader } from "@/lab/header";
import { InspectorSidebar } from "@/lab/inspector/inspector-sidebar";
import { BottomPanel } from "@/lab/panel/bottom-panel";

// The layout only. Each part reads what it needs from the LabProvider around it.
const LabLayout = () => {
  const { actions, meta } = useLab();
  return (
    <SidebarProvider>
      <ExperimentsSidebar />
      <SidebarInset>
        <LabHeader />
        <Resizable
          orientation="vertical"
          controller={meta.rows}
          autoSaveId="lab-rows"
          snapPoints={[25, 50, 75]}
          onLayoutCommit={() => {
            actions.syncPanel();
          }}
          className="min-h-0 flex-1 rounded-none border-0 inset-ring-0"
        >
          <ResizablePanel id="lab-main" minSize="160px">
            <BenchView />
          </ResizablePanel>
          <ResizableHandle aria-label="Resize panel" data-agent-hidden />
          <ResizablePanel
            id="lab-panel"
            defaultSize="320px"
            minSize="120px"
            collapsible
            className="overflow-hidden"
          >
            <BottomPanel />
          </ResizablePanel>
        </Resizable>
      </SidebarInset>
      <InspectorSidebar />
    </SidebarProvider>
  );
};

export { LabLayout };

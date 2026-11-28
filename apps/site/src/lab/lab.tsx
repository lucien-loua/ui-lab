import { Hint } from "@/components/hint";
import {
  TerminalWindowIcon,
  SlidersHorizontalIcon,
  RobotIcon,
  CodeIcon,
  FileTextIcon,
} from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { PaneToolbar } from "@/components/pane-toolbar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { SettingsPanel } from "@/lab/settings-panel";
import { BottomPanel } from "@/lab/bottom-panel";
import { experiments } from "@/lab/experiments";
import { Notes } from "@/lab/notes";
import { AgentView } from "@/lab/observation";
import type { Experiment, Settings } from "@/lab/types";
import { useBridge } from "@/lab/use-bridge";
import { UiSdkLogo } from "@/components/ui-sdk-logo";

const inspectorTabs = [
  { value: "settings", label: "Settings", Icon: SlidersHorizontalIcon },
  { value: "agent", label: "Agent view", Icon: RobotIcon },
  { value: "code", label: "Code", Icon: CodeIcon },
  { value: "findings", label: "Findings", Icon: FileTextIcon },
];

function Lab({
  experiment,
  settings,
  width,
  onSetupChange,
}: {
  experiment: Experiment;
  settings: Settings;
  width: number | null;
  onSetupChange: (settings: Settings, width: number | null) => void;
}) {
  const bridge = useBridge(JSON.stringify([settings, width]));
  const [rows] = useState(createResizableController);
  const [panelOpen, setPanelOpen] = useState(true);
  const togglePanel = () => {
    if (rows.isCollapsed("lab-panel")) rows.expand("lab-panel");
    else rows.collapse("lab-panel");
  };
  // A saved layout is restored without a change event.
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPanelOpen(!rows.isCollapsed("lab-panel")));
    return () => cancelAnimationFrame(frame);
  }, [rows]);
  useShortcut("mod+alt+r", () => onSetupChange({}, null), { description: "Reset settings" });
  useShortcut("mod+j", togglePanel, { description: "Toggle panel" });
  const code = experiment.code(settings);
  const { Bench } = experiment;

  return (
    <SidebarProvider>
      <Sidebar data-agent-hidden title="Experiments">
        <SidebarHeader>
          <div className="flex items-baseline gap-2">
            <UiSdkLogo className="h-4 w-auto shrink-0" />
            <span aria-hidden className="text-[22px] leading-none font-light text-foreground/25">
              /
            </span>
            {/* 22px gives "lab" the height of the 16px logo's letters. */}
            <span className="text-[22px] leading-none font-semibold">lab</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="Experiments" className="flex flex-col gap-1">
            {experiments.map((item) => (
              <Button
                key={item.id}
                variant={item.id === experiment.id ? "secondary" : "ghost"}
                className="justify-start"
                render={
                  <Link
                    to="/lab/$component"
                    params={{ component: item.id }}
                    aria-current={item.id === experiment.id ? "page" : undefined}
                  />
                }
              >
                {item.name}
              </Button>
            ))}
          </nav>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarHeader data-agent-hidden className="justify-between px-3">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger label="Toggle experiments" />
            <h1 className="truncate font-semibold">{experiment.name}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">
              {bridge.webmcp === null
                ? ""
                : bridge.webmcp
                  ? "WebMCP tools registered"
                  : "No WebMCP in this browser"}
            </span>
            <ThemeToggle />
            <Hint label="Toggle panel" shortcut="mod+j">
              <Button
                variant="toolbar"
                size="icon"
                aria-label="Toggle panel"
                aria-expanded={panelOpen}
                onClick={togglePanel}
              >
                <TerminalWindowIcon aria-hidden />
              </Button>
            </Hint>
            <SidebarTrigger side="right" label="Toggle observation" />
          </div>
        </SidebarHeader>
        <Resizable
          orientation="vertical"
          controller={rows}
          autoSaveId="lab-rows"
          onLayoutCommit={() => setPanelOpen(!rows.isCollapsed("lab-panel"))}
          className="min-h-0 flex-1 rounded-none border-0"
        >
          <ResizablePanel id="lab-main" minSize="160px">
            <main aria-label="Bench" className="relative h-full">
              <div className="flex h-full overflow-auto p-6">
                {/* m-auto centres the component and still lets a tall one scroll. */}
                <div className="m-auto">
                  <div
                    dir={settings.rtl ? "rtl" : "ltr"}
                    data-sized={width ? "" : undefined}
                    // A width of your choosing, outlined so its edges show.
                    style={width ? { width } : undefined}
                    className="outline-offset-4 data-sized:outline-1 data-sized:outline-border data-sized:outline-dashed"
                    data-agent-confirm={settings.confirm ? "Changes the role" : undefined}
                    data-agent-secret={settings.secret ? "" : undefined}
                  >
                    <Bench
                      settings={settings}
                      onChange={(details) => {
                        if (!settings.cancel || details.source !== "agent") return true;
                        details.cancel();
                        bridge.log("app", "Cancelled the agent's change in onValueChange");
                        return false;
                      }}
                    />
                  </div>
                </div>
              </div>
              {bridge.pending && (
                <div
                  data-agent-hidden
                  role="alert"
                  className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ring bg-muted p-4 text-sm"
                >
                  <p>
                    The agent wants to run <code>{bridge.pending.step.action}</code> on{" "}
                    <strong>{bridge.pending.step.label ?? bridge.pending.step.ref}</strong>
                    {bridge.pending.step.args.length > 0 && (
                      <> with {JSON.stringify(bridge.pending.step.args)}</>
                    )}
                    .{bridge.pending.step.confirm && <> {bridge.pending.step.confirm}.</>}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => bridge.pending?.answer(false)}>
                      Refuse
                    </Button>
                    <Button onClick={() => bridge.pending?.answer(true)}>Allow</Button>
                  </div>
                </div>
              )}
            </main>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize panel" data-agent-hidden />
          <ResizablePanel
            id="lab-panel"
            defaultSize="320px"
            minSize="120px"
            collapsible
            className="overflow-hidden"
          >
            <BottomPanel
              experiment={experiment}
              act={bridge.act}
              query={bridge.query}
              journal={bridge.journal}
              onClear={bridge.clearJournal}
              onClose={() => rows.collapse("lab-panel")}
            />
          </ResizablePanel>
        </Resizable>
      </SidebarInset>
      <Sidebar data-agent-hidden side="right" title="Inspector">
        <Tabs defaultValue="settings" className="min-h-0 flex-1 gap-0">
          <SidebarHeader className="@container px-3">
            <TabsList aria-label="Inspector" size="sm">
              {inspectorTabs.map(({ value, label, Icon }) => (
                <TabsTab key={value} value={value} className="group/tab">
                  <TabsTabIcon>
                    <Icon weight="fill" />
                  </TabsTabIcon>
                  {/* A narrow sidebar names only the selected tab; the others keep their name unseen. */}
                  <span className="@max-[20rem]:group-not-data-selected/tab:sr-only">{label}</span>
                </TabsTab>
              ))}
            </TabsList>
          </SidebarHeader>
          <SidebarContent className="gap-0 p-0">
            <TabsPanel value="settings" className="flex min-h-0 flex-col">
              <SettingsPanel
                controls={experiment.controls}
                settings={settings}
                width={width}
                onSetupChange={onSetupChange}
                policy={bridge.policy}
                onPolicyChange={bridge.setPolicy}
              />
            </TabsPanel>
            <TabsPanel value="agent" className="flex min-h-0 flex-col">
              <AgentView snapshot={bridge.snapshot} onRefresh={bridge.refresh} />
            </TabsPanel>
            <TabsPanel value="code" className="flex min-h-0 flex-col">
              <PaneToolbar title={`${experiment.id}.tsx`}>
                <CopyButton text={code} label="Copy the component code" />
              </PaneToolbar>
              <CodeBlock code={code} lang="tsx" aria-label="Component code" />
            </TabsPanel>
            <TabsPanel value="findings" className="flex min-h-0 flex-col">
              <Notes id={experiment.id} />
            </TabsPanel>
          </SidebarContent>
        </Tabs>
      </Sidebar>
    </SidebarProvider>
  );
}

export { Lab };

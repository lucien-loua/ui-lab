import { Hint } from "@/components/hint";
import { TerminalWindowIcon } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { PaneToolbar } from "@/components/pane-toolbar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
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
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { BottomPanel } from "@/lab/bottom-panel";
import { experiments } from "@/lab/experiments";
import { Notes } from "@/lab/notes";
import { AgentView } from "@/lab/observation";
import type { Experiment, Settings } from "@/lab/types";
import { useBridge, type Policy } from "@/lab/use-bridge";
import { site } from "@/lib/site";

const environment = [
  { key: "rtl", label: "right to left" },
  { key: "narrow", label: "narrow (240px)" },
];

const guards = [
  { key: "confirm", label: "data-agent-confirm" },
  { key: "secret", label: "data-agent-secret" },
  { key: "cancel", label: "app cancels agent changes" },
];

const policies: { value: Policy; label: string }[] = [
  { value: "allow", label: "Allow" },
  { value: "ask", label: "Ask me" },
  { value: "refuse", label: "Refuse" },
];

function Switches({
  title,
  controls,
  settings,
  onToggle,
}: {
  title: string;
  controls: { key: string; label: string }[];
  settings: Settings;
  onToggle: (key: string, on: boolean) => void;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 text-xs font-medium text-muted-foreground">{title}</legend>
      {controls.map((control) => (
        <label key={control.key} className="flex items-center gap-2 font-mono text-xs">
          <Switch
            checked={settings[control.key] ?? false}
            onCheckedChange={(on) => onToggle(control.key, on)}
          >
            <SwitchThumb />
          </Switch>
          {control.label}
        </label>
      ))}
    </fieldset>
  );
}

function Lab({
  experiment,
  settings,
  onSettingsChange,
}: {
  experiment: Experiment;
  settings: Settings;
  onSettingsChange: (settings: Settings) => void;
}) {
  const bridge = useBridge(JSON.stringify(settings));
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
  const toggle = (key: string, on: boolean) => onSettingsChange({ ...settings, [key]: on });
  useShortcut("mod+j", togglePanel, { description: "Toggle panel" });
  useShortcut("mod+alt+r", () => onSettingsChange({}), { description: "Reset settings" });
  const code = experiment.code(settings);
  const { Bench } = experiment;

  return (
    <SidebarProvider>
      <Sidebar data-agent-hidden title="Experiments">
        <SidebarHeader className="font-semibold">{site.name} lab</SidebarHeader>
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
                    className={settings.narrow ? "w-60" : undefined}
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
          <SidebarHeader>
            <TabsList aria-label="Inspector">
              <TabsTab value="settings">Settings</TabsTab>
              <TabsTab value="agent">Agent view</TabsTab>
              <TabsTab value="code">Code</TabsTab>
              <TabsTab value="findings">Findings</TabsTab>
            </TabsList>
          </SidebarHeader>
          <SidebarContent className="gap-0 p-0">
            <TabsPanel value="settings" className="flex flex-col gap-5 p-3">
              <Hint label="Turn every switch off" shortcut="mod+alt+r">
                <Button
                  size="xs"
                  variant="outline"
                  className="self-end aria-disabled:opacity-50"
                  aria-disabled={!Object.values(settings).some(Boolean) || undefined}
                  onClick={() => onSettingsChange({})}
                >
                  Reset
                </Button>
              </Hint>
              <div className="flex flex-col gap-5">
                <Switches
                  title="Component"
                  controls={experiment.controls}
                  settings={settings}
                  onToggle={toggle}
                />
                <Switches
                  title="Environment"
                  controls={environment}
                  settings={settings}
                  onToggle={toggle}
                />
                <Switches title="Guards" controls={guards} settings={settings} onToggle={toggle} />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-muted-foreground">Agent steps</span>
                <SegmentedControl
                  aria-label="Agent steps"
                  value={bridge.policy}
                  onValueChange={(value) => value && bridge.setPolicy(value as Policy)}
                >
                  <SegmentedControlIndicator />
                  {policies.map((policy) => (
                    <SegmentedControlItem key={policy.value} value={policy.value}>
                      {policy.label}
                    </SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </div>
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

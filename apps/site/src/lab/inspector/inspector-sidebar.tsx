import { useLab } from "@/lab/context";
import { CodeIcon, RobotIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import { CodeBlock } from "@/components/code/code-block";
import { CopyButton } from "@/components/code/copy-button";
import { PaneToolbar } from "@/components/layout/pane-toolbar";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { AgentView } from "@/lab/inspector/observation";
import { SettingsPanel } from "@/lab/inspector/settings-panel";

const inspectorTabs = [
  { value: "settings", label: "Settings", Icon: SlidersHorizontalIcon },
  { value: "agent", label: "Agent view", Icon: RobotIcon },
  { value: "code", label: "Code", Icon: CodeIcon },
];

const InspectorSidebar = () => {
  const { state, meta } = useLab();
  const { experiment } = meta;
  const code = experiment.code(state.settings);
  return (
    <Sidebar data-agent-hidden side="right" title="Inspector">
      <Tabs defaultValue="settings" className="min-h-0 flex-1 gap-0">
        <SidebarHeader className="@container px-3">
          <TabsList aria-label="Inspector">
            {inspectorTabs.map(({ value, label, Icon }) => (
              <TabsTab key={value} value={value} className="group/tab">
                <TabsTabIcon>
                  <Icon weight="fill" />
                </TabsTabIcon>
                {/* A narrow sidebar names only the selected tab; the others keep their name unseen. */}
                <span className="@max-xs:group-not-data-selected/tab:sr-only">{label}</span>
              </TabsTab>
            ))}
          </TabsList>
        </SidebarHeader>
        <SidebarContent className="gap-0 p-0">
          <TabsPanel value="settings" className="flex min-h-0 flex-col">
            <SettingsPanel />
          </TabsPanel>
          <TabsPanel value="agent" className="flex min-h-0 flex-col">
            <AgentView />
          </TabsPanel>
          <TabsPanel value="code" className="flex min-h-0 flex-col">
            <PaneToolbar title={`${experiment.id}.tsx`}>
              <CopyButton text={code} label="Copy the component code" />
            </PaneToolbar>
            <CodeBlock code={code} lang="tsx" aria-label="Component code" />
          </TabsPanel>
        </SidebarContent>
      </Tabs>
    </Sidebar>
  );
};

export { InspectorSidebar };

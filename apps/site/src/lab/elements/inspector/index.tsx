import { CodeIcon, RobotIcon, SlidersHorizontalIcon } from "@phosphor-icons/react";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/sidebar";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { useLab } from "@/lab/context";
import { AgentView } from "@/lab/elements/inspector/agent-view";
import { CodeView } from "@/lab/elements/inspector/code-view";
import { Settings } from "@/lab/elements/inspector/settings";
import { isTab } from "@/lab/lib/search";

const inspectorTabs = [
  { value: "settings", label: "Settings", Icon: SlidersHorizontalIcon },
  { value: "agent", label: "Agent view", Icon: RobotIcon },
  { value: "code", label: "Code", Icon: CodeIcon },
];

const Inspector = () => {
  const { state, actions } = useLab();
  return (
    <Sidebar data-agent-hidden side="right" title="Inspector">
      <Tabs
        value={state.tab}
        onValueChange={(value) => {
          if (isTab(value)) {
            actions.setView({ tab: value });
          }
        }}
        className="min-h-0 flex-1 gap-0"
      >
        <SidebarHeader className="@container px-3">
          <TabsList aria-label="Inspector">
            {inspectorTabs.map(({ value, label, Icon }) => (
              <TabsTab key={value} value={value} className="group/tab">
                <TabsTabIcon>
                  <Icon weight="fill" />
                </TabsTabIcon>
                <span className="@max-xs:group-not-data-selected/tab:sr-only">{label}</span>
              </TabsTab>
            ))}
          </TabsList>
        </SidebarHeader>
        <SidebarContent className="gap-0 p-0">
          <TabsPanel
            value="settings"
            keepMounted
            className="flex min-h-0 flex-col not-data-selected:hidden"
          >
            <Settings />
          </TabsPanel>
          <TabsPanel value="agent" className="flex min-h-0 flex-col">
            <AgentView />
          </TabsPanel>
          <TabsPanel value="code" className="flex min-h-0 flex-col">
            <CodeView />
          </TabsPanel>
        </SidebarContent>
      </Tabs>
    </Sidebar>
  );
};

export { Inspector };

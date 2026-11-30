import { ListBulletsIcon, TerminalWindowIcon, XIcon } from "@phosphor-icons/react";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { useLab } from "@/lab/context";
import { Journal } from "@/lab/elements/console/journal";
import { Runner } from "@/lab/elements/console/runner";

const Console = () => {
  const { state, actions } = useLab();
  return (
    <Tabs
      defaultValue="console"
      render={<section />}
      aria-label="Panel"
      data-agent-hidden
      className="h-full gap-0"
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1.5">
        <TabsList aria-label="Panel">
          <TabsTab value="console">
            <TabsTabIcon>
              <TerminalWindowIcon weight="fill" />
            </TabsTabIcon>
            Console
          </TabsTab>
          <TabsTab value="journal">
            <TabsTabIcon>
              <ListBulletsIcon weight="fill" />
            </TabsTabIcon>
            Journal ({state.journal.length})
          </TabsTab>
        </TabsList>
        <Hint label="Close panel" shortcut="mod+j">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Close panel"
            onClick={() => {
              actions.closePanel();
            }}
          >
            <XIcon aria-hidden />
          </Button>
        </Hint>
      </div>
      <TabsPanel value="console" keepMounted className="min-h-0 overflow-hidden">
        <Runner />
      </TabsPanel>
      <TabsPanel value="journal" className="min-h-0 overflow-hidden">
        <Journal />
      </TabsPanel>
    </Tabs>
  );
};

export { Console };

import { ListBulletsIcon, TerminalWindowIcon, XIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { useLab } from "@/lab/context";
import { Journal } from "@/lab/elements/console/journal";
import type { Filter } from "@/lab/elements/console/journal";
import { Runner } from "@/lab/elements/console/runner";
import { isPanel } from "@/lab/lib/search";

const Console = () => {
  const { state, actions } = useLab();
  const [filter, setFilter] = useState<Filter>("all");
  return (
    <Tabs
      value={state.panel}
      onValueChange={(value) => {
        if (isPanel(value)) {
          actions.setView({ panel: value });
        }
      }}
      render={<section />}
      aria-label="Panel"
      data-agent-hidden
      className="h-full gap-0 bg-sidebar text-sidebar-foreground"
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
        <Journal filter={filter} onFilterChange={setFilter} />
      </TabsPanel>
    </Tabs>
  );
};

export { Console };

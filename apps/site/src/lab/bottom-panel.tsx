import { Hint } from "@/components/hint";
import { XIcon, TerminalWindowIcon, ListBulletsIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { AgentConsole } from "@/lab/console";
import { Journal } from "@/lab/journal";
import type { Experiment } from "@/lab/types";
import type { Bridge, Entry } from "@/lab/use-bridge";

function BottomPanel({
  experiment,
  act,
  query,
  journal,
  onClear,
  onClose,
}: {
  experiment: Experiment;
  act: Bridge["act"];
  query: Bridge["query"];
  journal: Entry[];
  onClear: () => void;
  onClose: () => void;
}) {
  return (
    <Tabs defaultValue="console" data-agent-hidden className="h-full gap-0">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b px-3 py-1">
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
            Journal ({journal.length})
          </TabsTab>
        </TabsList>
        <Hint label="Close panel" shortcut="mod+j">
          <Button size="icon-sm" variant="ghost" aria-label="Close panel" onClick={onClose}>
            <XIcon aria-hidden />
          </Button>
        </Hint>
      </div>
      {/* Both stay mounted, so the typed steps and their result survive a tab change. */}
      <TabsPanel value="console" keepMounted className="min-h-0 overflow-hidden">
        <AgentConsole experiment={experiment} act={act} query={query} />
      </TabsPanel>
      <TabsPanel value="journal" className="min-h-0 overflow-auto p-3">
        <Journal journal={journal} onClear={onClear} />
      </TabsPanel>
    </Tabs>
  );
}

export { BottomPanel };

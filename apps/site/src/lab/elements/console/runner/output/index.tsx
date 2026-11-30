import { BracketsCurlyIcon, ClockIcon, TrashIcon } from "@phosphor-icons/react";
import { CopyButton } from "@/components/code/copy-button";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { useRunner } from "@/lab/elements/console/runner/context";
import { History } from "@/lab/elements/console/runner/output/history";
import { RunResult } from "@/lab/elements/console/runner/output/run-result";

const Output = () => {
  const { state, actions } = useRunner();
  const { view, shown, running, runs } = state;
  return (
    <Tabs
      value={view}
      onValueChange={(value) => {
        if (value !== null && value !== "") {
          actions.setView(value);
        }
      }}
      className="relative h-full gap-0"
    >
      <TabsList aria-label="Output" className="m-1 shrink-0">
        <TabsTab value="result">
          <TabsTabIcon>
            <BracketsCurlyIcon weight="fill" />
          </TabsTabIcon>
          Result
        </TabsTab>
        <TabsTab value="history">
          <TabsTabIcon>
            <ClockIcon weight="fill" />
          </TabsTabIcon>
          History ({runs.length})
        </TabsTab>
      </TabsList>
      {view === "result" && shown && !running && (
        <CopyButton
          text={JSON.stringify(shown.result, null, 2)}
          label="Copy the result"
          iconOnly
          className="absolute inset-e-1 top-1"
        />
      )}
      {view === "history" && runs.length > 0 && (
        <Hint label="Forget every past run">
          <Button
            size="icon"
            variant="ghost"
            aria-label="Clear history"
            className="absolute inset-e-1 top-1"
            onClick={() => {
              actions.clear();
            }}
          >
            <TrashIcon aria-hidden />
          </Button>
        </Hint>
      )}
      <TabsPanel
        value="result"
        keepMounted
        className="flex min-h-0 flex-col not-data-selected:hidden"
      >
        <RunResult />
      </TabsPanel>
      <TabsPanel value="history" className="min-h-0 overflow-auto border-t">
        <History />
      </TabsPanel>
    </Tabs>
  );
};

export { Output };

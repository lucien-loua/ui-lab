import { BracketsCurlyIcon, ClockIcon, TrashIcon } from "@phosphor-icons/react";
import { CopyButton } from "@/components/code/copy-button";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import { useRunner } from "@/lab/elements/console/runner/context";
import { History } from "@/lab/elements/console/runner/output/history";
import { isOutput } from "@/lab/elements/console/runner/transitions";
import { RunResult } from "@/lab/elements/console/runner/output/run-result";

const Output = () => {
  const { state, actions } = useRunner();
  const { output, shown, running, runs } = state;
  return (
    <Tabs
      value={output}
      onValueChange={(value) => {
        if (isOutput(value)) {
          actions.setOutput(value);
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
      {output === "result" && shown && !running && (
        <CopyButton
          text={JSON.stringify(shown.result, null, 2)}
          label="Copy the result"
          iconOnly
          className="absolute inset-e-1 top-1"
        />
      )}
      {output === "history" && runs.length > 0 && (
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
      <TabsPanel value="history" className="flex min-h-0 flex-col border-t">
        <ScrollArea className="min-h-0 flex-1">
          <ScrollAreaViewport aria-label="Runs" render={<section />}>
            <ScrollAreaContent>
              <History />
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar orientation="vertical">
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
          <ScrollAreaScrollbar orientation="horizontal">
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
          <ScrollAreaCorner />
        </ScrollArea>
      </TabsPanel>
    </Tabs>
  );
};

export { Output };

import { Hint } from "@/components/hint";
import type { AgentComponent } from "@ui-sdk/react/agent";
import { CodeBlock } from "@/components/code-block";
import { PaneToolbar } from "@/components/pane-toolbar";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";

function AgentView({ snapshot, onRefresh }: { snapshot: AgentComponent[]; onRefresh: () => void }) {
  const json = JSON.stringify(snapshot, null, 2);
  return (
    <>
      <PaneToolbar title="snapshot()">
        <CopyButton text={json} label="Copy the snapshot" />
        <Hint label="Take a new snapshot()">
          <Button size="xs" variant="ghost" onClick={onRefresh}>
            Read again
          </Button>
        </Hint>
      </PaneToolbar>
      <CodeBlock code={json} lang="json" aria-label="Snapshot" className="whitespace-pre-wrap" />
    </>
  );
}

export { AgentView };

import { Hint } from "@/components/hint";
import type { AgentComponent } from "@ui-sdk/react/agent";
import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";

function AgentView({ snapshot, onRefresh }: { snapshot: AgentComponent[]; onRefresh: () => void }) {
  return (
    <section className="flex min-w-0 flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-mono text-xs text-muted-foreground">snapshot()</h2>
        <div className="flex gap-1">
          <CopyButton text={JSON.stringify(snapshot, null, 2)} label="Copy the snapshot" />
          <Hint label="Take a new snapshot()">
            <Button size="xs" variant="ghost" onClick={onRefresh}>
              Read again
            </Button>
          </Hint>
        </div>
      </div>
      <pre className="overflow-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap">
        {JSON.stringify(snapshot, null, 2)}
      </pre>
    </section>
  );
}

export { AgentView };

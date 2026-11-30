import { useLab } from "@/lab/context";
import { Hint } from "@/components/hint";
import { CodeBlock } from "@/components/code/code-block";
import { PaneHeader } from "@/lab/elements/inspector/shared/pane-header";
import { CopyButton } from "@/components/code/copy-button";
import { Button } from "@/components/ui/button";

const AgentView = () => {
  const { state, actions } = useLab();
  const json = JSON.stringify(state.snapshot, null, 2);
  return (
    <>
      <PaneHeader title="snapshot()">
        <CopyButton text={json} label="Copy the snapshot" />
        <Hint label="Take a new snapshot()">
          <Button
            variant="ghost"
            onClick={() => {
              actions.refresh();
            }}
          >
            Read again
          </Button>
        </Hint>
      </PaneHeader>
      <CodeBlock code={json} lang="json" aria-label="Snapshot" className="whitespace-pre-wrap" />
    </>
  );
};

export { AgentView };

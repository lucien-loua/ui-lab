import { CodeBlock } from "@/components/code/code-block";
import { CopyButton } from "@/components/code/copy-button";
import { useLab } from "@/lab/context";
import { PaneHeader } from "@/lab/elements/inspector/shared/pane-header";

const CodeView = () => {
  const { state, meta } = useLab();
  const code = meta.experiment.code(state.settings);
  return (
    <>
      <PaneHeader title={`${meta.experiment.id}.tsx`}>
        <CopyButton text={code} label="Copy the component code" />
      </PaneHeader>
      <CodeBlock code={code} lang="tsx" aria-label="Component code" />
    </>
  );
};

export { CodeView };

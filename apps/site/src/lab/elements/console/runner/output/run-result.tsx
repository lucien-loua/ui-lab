import { CodeBlock } from "@/components/code/code-block";
import { useRunner } from "@/lab/elements/console/runner/context";

const Status = () => {
  const { shown: run, running } = useRunner().state;
  if (running) {
    return <p className="text-muted-foreground">Running…</p>;
  }
  if (!run) {
    return <p className="text-muted-foreground">No run yet</p>;
  }
  return (
    <>
      <p
        data-ok={run.ok || undefined}
        className="font-semibold text-destructive data-ok:text-foreground"
      >
        {run.ok ? "ok" : "failed"}
      </p>
      <p className="text-muted-foreground tabular-nums">
        {run.mode} · {run.count} · {run.duration} ms
      </p>
      {run.error !== undefined && run.error !== "" && (
        <p className="w-full text-destructive">{run.error}</p>
      )}
    </>
  );
};

const RunResult = () => {
  const { shown } = useRunner().state;
  return (
    <>
      <div className="flex shrink-0 flex-wrap items-center gap-x-3 border-t px-3 py-1.5 font-mono text-xs">
        <Status />
      </div>
      {shown ? (
        <CodeBlock
          code={JSON.stringify(shown.result, null, 2)}
          lang="json"
          aria-label="Result"
          data-slot="console-result"
          className="whitespace-pre-wrap"
        />
      ) : (
        <p data-slot="console-result" className="p-3 font-mono text-xs">
          Run a step or a query to see what the agent gets back.
        </p>
      )}
    </>
  );
};

export { RunResult };

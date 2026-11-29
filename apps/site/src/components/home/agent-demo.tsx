import { useEffect, useState } from "react";

import { CodeBlock } from "@/components/code/code-block";
import { Button } from "@/components/ui/button";
import { getAgent, setAllow } from "@/lab/agent/bridge";
import type { Example } from "@/lab/console/runs";
import type { Experiment } from "@/lab/types";

interface Outcome {
  call: string;
  ok: boolean;
  message: string;
  result: unknown;
}

// A few calls that show an agent succeeding, being refused and reading.
const picks = (examples: Example[]) => [
  ...examples.filter((example) => "steps" in example).slice(0, 3),
  ...examples.filter((example) => "query" in example).slice(0, 1),
];

const run = async (example: Example): Promise<Outcome> => {
  if ("steps" in example) {
    const result = await getAgent().act({ steps: example.steps });
    return {
      call: `act(${JSON.stringify({ steps: example.steps })})`,
      ok: result.ok,
      message: result.error
        ? `The agent’s step failed: ${result.error.message}`
        : "The agent’s change was applied.",
      result,
    };
  }
  const result = await getAgent().query(example.query);
  const failed = "error" in result;
  return {
    call: `query(${JSON.stringify(example.query)})`,
    ok: !failed,
    message: failed ? result.error : "The agent read the component.",
    result,
  };
};

const AgentDemo = ({ experiment }: { experiment: Experiment }) => {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const { Bench } = experiment;

  useEffect(() => {
    // Only the buttons below call the agent here, so the person has already agreed.
    setAllow(() => true);
    return () => {
      setAllow(() => false);
    };
  }, []);

  return (
    <div className="flex min-h-0 min-w-0 flex-col">
      <div className="relative flex min-h-64 flex-1 flex-col overflow-auto lg:min-h-52 lg:flex-2 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.25rem_1.25rem] p-3 sm:p-4">
        {/* m-auto centres the component and still lets a large one scroll. */}
        <div className="m-auto rounded-xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 sm:p-6 dark:ring-foreground/10">
          <Bench settings={{}} onChange={() => true} />
        </div>
      </div>
      <div
        data-agent-hidden
        className="flex flex-col gap-3 border-t bg-background p-4 lg:min-h-0 lg:flex-3"
      >
        <fieldset className="flex min-w-0 flex-wrap gap-2">
          <legend className="sr-only">Run as an agent</legend>
          {picks(experiment.examples).map((example) => (
            <Button
              key={example.label}
              variant="outline"
              onClick={async () => {
                setOutcome(await run(example));
              }}
            >
              {example.label}
            </Button>
          ))}
        </fieldset>
        <output
          className={outcome?.ok === false ? "block text-sm text-destructive" : "block text-sm"}
        >
          {outcome?.message ?? "Use the component yourself, or pick a call for the agent to make."}
        </output>
        <div className="flex h-96 flex-col overflow-hidden rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-muted/40 lg:h-auto lg:min-h-0 lg:flex-1">
          {outcome ? (
            <>
              <p className="border-b px-3 py-2 font-mono text-xs wrap-anywhere">{outcome.call}</p>
              <CodeBlock
                aria-label="What the agent gets back"
                code={JSON.stringify(outcome.result, null, 2)}
                lang="json"
                className="whitespace-pre-wrap wrap-anywhere"
              />
            </>
          ) : (
            <p className="m-auto text-xs text-muted-foreground">
              What the agent gets back shows here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export { AgentDemo };

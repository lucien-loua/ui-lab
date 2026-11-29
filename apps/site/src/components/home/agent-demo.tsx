import { CaretDownIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { CodeBlock } from "@/components/code/code-block";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxField,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import { getAgent, setAllow } from "@/lab/agent/bridge";
import type { Example } from "@/lab/console/runs";
import { experiments } from "@/lab/experiments";
import type { Experiment } from "@/lab/types";

type Outcome = { call: string; ok: boolean; message: string; result: unknown };

// A few calls that show an agent succeeding, being refused and reading.
function picks(examples: Example[]) {
  return [
    ...examples.filter((example) => "steps" in example).slice(0, 3),
    ...examples.filter((example) => "query" in example).slice(0, 1),
  ];
}

async function run(example: Example): Promise<Outcome> {
  if ("steps" in example) {
    const result = await getAgent().act({ steps: example.steps });
    return {
      call: `act(${JSON.stringify({ steps: example.steps })})`,
      ok: result.ok,
      message: result.error?.message ?? "The agent's change was applied.",
      result,
    };
  }
  const result = await getAgent().query(example.query);
  const failed = "error" in result;
  return {
    call: `query(${JSON.stringify(example.query)})`,
    ok: !failed,
    message: failed ? String(result.error) : "The agent read the component.",
    result,
  };
}

const nameOf = (id: string) => experiments.find((item) => item.id === id)?.name ?? id;

// A search rather than tabs: the lab keeps gaining experiments.
function ExperimentPicker({ value, onPick }: { value: string; onPick: (id: string) => void }) {
  const [field, setField] = useState<HTMLDivElement | null>(null);
  return (
    <Combobox value={value} onValueChange={(next) => next && onPick(next)} itemToLabel={nameOf}>
      <ComboboxLabel>Component</ComboboxLabel>
      <ComboboxField ref={setField} className="w-48">
        <ComboboxInput
          placeholder="Search a component"
          // Typing then replaces the current name instead of adding to it.
          onClick={(event) => event.currentTarget.select()}
          onFocus={(event) => event.currentTarget.select()}
        />
        <ComboboxTrigger aria-label="Show components">
          <CaretDownIcon aria-hidden />
        </ComboboxTrigger>
      </ComboboxField>
      <ComboboxContent anchor={field}>
        <ComboboxEmpty>No experiment by that name.</ComboboxEmpty>
        <ComboboxList>
          {experiments.map((item) => (
            <ComboboxItem key={item.id} value={item.id} label={item.name}>
              {item.name}
              <ComboboxItemIndicator />
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function AgentDemo({
  experiment,
  onPick,
}: {
  experiment: Experiment;
  onPick: (id: string) => void;
}) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const { Bench } = experiment;

  useEffect(() => {
    // Only the buttons below call the agent here, so the person has already agreed.
    setAllow(() => true);
    return () => setAllow(() => false);
  }, []);

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex min-h-64 flex-1 flex-col gap-4 overflow-auto bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.25rem_1.25rem] p-4">
        <div data-agent-hidden className="flex items-center gap-2 self-start">
          <ExperimentPicker
            value={experiment.id}
            onPick={(id) => {
              onPick(id);
              setOutcome(null);
            }}
          />
        </div>
        {/* m-auto centres the component and still lets a large one scroll. */}
        <div className="m-auto rounded-xl border bg-background p-6 shadow-sm">
          <Bench key={experiment.id} settings={{}} onChange={() => true} />
        </div>
      </div>
      <div data-agent-hidden className="flex flex-col gap-3 border-t bg-background p-4">
        <div role="group" aria-label="Run as an agent" className="flex flex-wrap gap-2">
          {picks(experiment.examples).map((example) => (
            <Button
              key={example.label}
              variant="outline"
              onClick={() => void run(example).then(setOutcome)}
            >
              {example.label}
            </Button>
          ))}
        </div>
        <p role="status" className={outcome?.ok === false ? "text-sm text-destructive" : "text-sm"}>
          {outcome?.message ?? "Use the component yourself, or pick a call for the agent to make."}
        </p>
        <div className="flex h-96 flex-col overflow-hidden rounded-lg border bg-muted/40">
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
}

export { AgentDemo };

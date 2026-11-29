import { useLab } from "@/lab/context";
import { Hint } from "@/components/layout/hint";
import { PlayIcon, BracketsCurlyIcon, ClockIcon } from "@phosphor-icons/react";
import { announce } from "@ui-sdk/core";
import type { AgentStep } from "@ui-sdk/react/agent";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { useRef, useState } from "react";
import { CodeBlock } from "@/components/code/code-block";
import { CodeEditor } from "@/components/code/code-editor";
import { CopyButton } from "@/components/code/copy-button";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { Tabs, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { History } from "@/lab/console/history";
import { useRuns, type Example, type Mode, type Query, type Run } from "@/lab/console/runs";
import { useWide } from "@/lib/use-wide";

const format = (example: Example) =>
  JSON.stringify("steps" in example ? example.steps : example.query, null, 2);

const modeOf = (example: Example): Mode => ("steps" in example ? "act" : "query");

function firstSource(examples: Example[], mode: Mode) {
  const example = examples.find((item) => modeOf(item) === mode);
  return example ? format(example) : "";
}

function Status({ run, running }: { run: Run | null; running: boolean }) {
  if (running) return <p className="text-muted-foreground">Running…</p>;
  if (!run) return <p className="text-muted-foreground">No run yet</p>;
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
      {run.error && <p className="w-full text-destructive">{run.error}</p>}
    </>
  );
}

// Fills the editor. It reads "Custom" once the text matches no example.
function ExamplePicker({
  examples,
  source,
  needs,
  onPick,
}: {
  examples: Example[];
  source: string;
  needs: (example: Example) => string;
  onPick: (example: Example) => void;
}) {
  const current = examples.find((example) => format(example) === source);
  return (
    <Select
      items={examples.map(({ label }) => ({ value: label, label }))}
      value={current?.label ?? null}
      onValueChange={(label) => {
        const example = examples.find((item) => item.label === label);
        if (example) onPick(example);
      }}
      placeholder="Custom"
    >
      <SelectTrigger aria-label="Example" className="max-w-full min-w-0">
        <span className="text-foreground/60">Example</span>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="w-72">
        {examples.map((example) => (
          <SelectItem key={example.label} value={example.label} label={example.label}>
            <span className="flex min-w-0 flex-col">
              <span>{example.label}</span>
              <span className="text-xs text-muted-foreground">
                {example.description}
                {needs(example)}
              </span>
            </span>
            <SelectItemIndicator />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function AgentConsole() {
  const { state, actions, meta } = useLab();
  const { experiment } = meta;
  const { examples } = experiment;
  const wide = useWide();
  const history = useRuns(experiment.id);
  const [mode, setMode] = useState<Mode>("act");
  // Each mode keeps its own draft.
  const [drafts, setDrafts] = useState(() => ({
    act: firstSource(examples, "act"),
    query: firstSource(examples, "query"),
  }));
  const [shown, setShown] = useState<Run | null>(null);
  const [view, setView] = useState("result");
  const [problem, setProblem] = useState("");
  const [running, setRunning] = useState(false);
  const busy = useRef(false);
  const source = drafts[mode];

  const edit = (next: Mode, text: string) => {
    setMode(next);
    setDrafts((all) => ({ ...all, [next]: text }));
    setProblem("");
  };

  const send = async (kind: Mode, input: unknown) => {
    if (kind === "act") {
      const result = await actions.act(input as AgentStep[]);
      const sent = Array.isArray(input) ? input.length : 0;
      return {
        ok: result.ok,
        count: `${result.steps?.length ?? 0}/${sent} steps`,
        error: result.error?.message,
        result,
      };
    }
    const result = await actions.query(input as Query);
    const failed = "error" in result;
    return {
      ok: !failed,
      count: failed ? "no match" : `${result.length} found`,
      error: failed ? result.error : undefined,
      result,
    };
  };

  const run = async (kind: Mode, text: string) => {
    // The shortcut doesn't go through the button's disabled state.
    if (busy.current) return;
    setProblem("");
    let input: unknown;
    try {
      input = JSON.parse(text);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Not valid JSON.");
      return;
    }
    busy.current = true;
    setRunning(true);
    setView("result");
    const at = Date.now();
    const start = performance.now();
    try {
      const outcome = await send(kind, input);
      const done: Run = {
        id: `${at}-${Math.random().toString(36).slice(2, 7)}`,
        mode: kind,
        source: text,
        at,
        duration: Math.round(performance.now() - start),
        ...outcome,
      };
      setShown(done);
      history.add(done);
      announce([done.ok ? "ok" : "failed", done.count, done.error].filter(Boolean).join(", "));
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The bridge refused this input.");
    } finally {
      busy.current = false;
      setRunning(false);
    }
  };

  useShortcut("mod+enter", () => void run(mode, source), { description: "Run the console input" });

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center gap-3 border-b px-3 py-1.5">
        <SegmentedControl
          aria-label="Bridge method"

          className="shrink-0"
          value={mode}
          onValueChange={(value) => {
            if (!value) return;
            setMode(value as Mode);
            setProblem("");
          }}
        >
          <SegmentedControlIndicator />
          <SegmentedControlItem value="act" className="font-mono">
            act()
          </SegmentedControlItem>
          <SegmentedControlItem value="query" className="font-mono">
            query()
          </SegmentedControlItem>
        </SegmentedControl>
        <div className="flex min-w-0 flex-1">
          <ExamplePicker
            examples={examples.filter((example) => modeOf(example) === mode)}
            source={source}
            needs={(example) => {
              return [true, false]
                .map((on) => {
                  const labels = Object.entries(example.settings ?? {})
                    .filter(([, value]) => value === on)
                    .map(
                      ([key]) =>
                        experiment.controls.find((control) => control.key === key)?.label ?? key,
                    );
                  return labels.length > 0
                    ? ` Turns ${on ? "on" : "off"} ${labels.join(", ")}.`
                    : "";
                })
                .join("");
            }}
            onPick={(example) => {
              if (example.settings)
                actions.setSetup({
                  settings: { ...state.settings, ...example.settings },
                  width: state.width,
                });
              edit(mode, format(example));
            }}
          />
        </div>
        <Hint label={mode === "act" ? "Run the steps" : "Run the query"} shortcut="mod+enter">
          <Button disabled={running} focusableWhenDisabled onClick={() => void run(mode, source)}>
            <PlayIcon aria-hidden weight="fill" data-icon="inline-start" />
            Run
          </Button>
        </Hint>
      </div>
      <Resizable
        orientation={wide ? "horizontal" : "vertical"}
        autoSaveId="lab-console"
        snapPoints={[25, 50, 75]}
        className="min-h-0 flex-1 rounded-none border-0 inset-ring-0"
      >
        <ResizablePanel id="console-steps" defaultSize={45} minSize={20}>
          <Field invalid={problem !== ""} className="h-full gap-0">
            <FieldLabel className="sr-only">
              {mode === "act" ? "Steps for act()" : "Input for query()"}
            </FieldLabel>
            <CodeEditor
              lang="json"
              value={source}
              onValueChange={(text) => setDrafts((all) => ({ ...all, [mode]: text }))}
            />
            {problem && <FieldError className="border-t px-3 py-1.5">{problem}</FieldError>}
          </Field>
        </ResizablePanel>
        <ResizableHandle aria-label="Resize result" />
        <ResizablePanel id="console-result" minSize={20} className="overflow-hidden">
          <Tabs
            value={view}
            onValueChange={(value) => value && setView(value)}
            className="h-full gap-0"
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
                History ({history.runs.length})
              </TabsTab>
            </TabsList>
            <TabsPanel
              value="result"
              keepMounted
              className="flex min-h-0 flex-col not-data-selected:hidden"
            >
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 border-y px-3 py-1.5 font-mono text-xs">
                <Status run={shown} running={running} />
                {shown && !running && (
                  <span className="ms-auto">
                    <CopyButton
                      text={JSON.stringify(shown.result, null, 2)}
                      label="Copy the result"
                    />
                  </span>
                )}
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
            </TabsPanel>
            <TabsPanel value="history" className="min-h-0 overflow-auto border-t">
              <History
                runs={history.runs}
                selected={shown?.id}
                disabled={running}
                onOpen={(past) => {
                  edit(past.mode, past.source);
                  setShown(past);
                  setView("result");
                }}
                onReplay={(past) => {
                  edit(past.mode, past.source);
                  void run(past.mode, past.source);
                }}
                onClear={history.clear}
              />
            </TabsPanel>
          </Tabs>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}

export { AgentConsole };

import { Hint } from "@/components/layout/hint";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { z } from "zod";
import type { Run } from "@/lab/console/runs";

// One line that tells runs apart: what was asked of which component.
const stepsSchema = z.array(
  z.object({
    ref: z.string().optional(),
    action: z.string().optional(),
    args: z.array(z.unknown()).optional(),
  }),
);

const describe = ({ mode, source }: Run) => {
  const value: unknown = JSON.parse(source);
  const steps = stepsSchema.safeParse(value);
  if (mode === "query" || !steps.success) {
    return JSON.stringify(value);
  }
  return steps.data
    .map((step) => `${step.ref}.${step.action}(${JSON.stringify(step.args ?? []).slice(1, -1)})`)
    .join(" → ");
};

const History = ({
  runs,
  selected,
  disabled,
  onOpen,
  onReplay,
  onClear,
}: {
  runs: Run[];
  selected: string | undefined;
  disabled: boolean;
  onOpen: (run: Run) => void;
  onReplay: (run: Run) => void;
  onClear: () => void;
}) => {
  if (runs.length === 0) {
    return <p className="p-3 text-xs text-muted-foreground">Runs you make are listed here.</p>;
  }
  return (
    <div className="flex flex-col">
      <Hint label="Forget every past run">
        <Button variant="ghost" className="m-1 self-end" onClick={onClear}>
          Clear history
        </Button>
      </Hint>
      <ol className="flex flex-col font-mono text-xs">
        {runs.map((run) => {
          const text = describe(run);
          const time = new Date(run.at).toLocaleTimeString();
          return (
            <li key={run.id} className="flex items-center gap-1 border-t pe-1">
              <button
                type="button"
                aria-current={run.id === selected || undefined}
                onClick={() => {
                  onOpen(run);
                }}
                className="flex min-w-0 flex-1 items-center gap-2 px-3 py-1.5 text-start outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset aria-current:bg-muted"
              >
                <span className="shrink-0 text-muted-foreground">{time}</span>
                <span
                  data-ok={run.ok || undefined}
                  className="w-12 shrink-0 font-semibold text-destructive data-ok:text-foreground"
                >
                  {run.ok ? "ok" : "failed"}
                </span>
                <span className="w-10 shrink-0 text-muted-foreground">{run.mode}</span>
                <span className="truncate">{text}</span>
              </button>
              <Hint label="Run it again">
                <Button
                  size="icon"
                  variant="ghost"
                  className="aria-disabled:opacity-50"
                  aria-disabled={disabled || undefined}
                  aria-label={`Replay ${text} from ${time}`}
                  onClick={() => {
                    onReplay(run);
                  }}
                >
                  <ArrowClockwiseIcon aria-hidden />
                </Button>
              </Hint>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export { History };

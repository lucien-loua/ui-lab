import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import type { Entry } from "@/lab/use-bridge";

function Journal({ journal, onClear }: { journal: Entry[]; onClear: () => void }) {
  if (journal.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No changes yet. Use the component, or run a step.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <Hint label="Empty the journal">
        <Button size="sm" variant="ghost" className="self-end" onClick={onClear}>
          Clear
        </Button>
      </Hint>
      <ol className="flex flex-col font-mono text-xs">
        {journal.map((entry) => (
          <li key={entry.id} className="flex gap-3 border-b py-1.5 break-words last:border-b-0">
            <span className="shrink-0 text-muted-foreground">{entry.time}</span>
            <span className="w-24 shrink-0 font-semibold">{entry.source}</span>
            <span className="min-w-0">{entry.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export { Journal };

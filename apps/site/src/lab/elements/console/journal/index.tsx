import { CopyButton } from "@/components/code/copy-button";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import type { Entry } from "@/lab/agent/use-bridge";
import { useLab } from "@/lab/context";

type Filter = "all" | "person" | "agent" | "app";

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "person", label: "Person" },
  { value: "agent", label: "Agent" },
  { value: "app", label: "App" },
];

const isFilter = (value: unknown): value is Filter =>
  filters.some((filter) => filter.value === value);

const actor = (source: string) => {
  if (source === "agent") {
    return "agent";
  }
  return ["app", "lab", "programmatic"].includes(source) ? "app" : "person";
};

const describe = ({ time, source, text, change }: Entry) =>
  change
    ? `${time} ${source} ${change.component} ${change.key}: ${change.previous} → ${change.value} (${change.reason})`
    : `${time} ${source} ${text}`;

const Row = ({ entry }: { entry: Entry }) => {
  const { change } = entry;
  return (
    <tr className="border-b align-top hover:bg-muted/60">
      <td className="py-1.5 ps-3 pe-3 whitespace-nowrap text-muted-foreground tabular-nums">
        {entry.time}
      </td>
      <td className="py-1 pe-3">
        <span
          data-actor={actor(entry.source)}
          className="inline-block rounded-md bg-muted px-1.5 py-0.5 whitespace-nowrap data-[actor=agent]:bg-primary data-[actor=agent]:text-primary-foreground"
        >
          {entry.source}
        </span>
      </td>
      {change ? (
        <>
          <td className="py-1.5 pe-3 whitespace-nowrap">
            {change.component} <span className="text-muted-foreground">{change.key}</span>
          </td>
          <td className="w-full py-1.5 pe-3 wrap-anywhere">
            <span className="text-muted-foreground">{change.previous}</span>
            <span aria-label="became"> → </span>
            <span className="font-semibold">{change.value}</span>
          </td>
          <td className="py-1.5 pe-3 whitespace-nowrap text-muted-foreground">{change.reason}</td>
        </>
      ) : (
        <td colSpan={3} className="py-1.5 pe-3 wrap-anywhere">
          {entry.text}
        </td>
      )}
    </tr>
  );
};

const Journal = ({
  filter,
  onFilterChange,
}: {
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
}) => {
  const { state, actions } = useLab();
  const { journal } = state;
  const shown = journal.filter((entry) => filter === "all" || actor(entry.source) === filter);

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="min-h-0 flex-1">
        <ScrollAreaViewport aria-label="Changes" render={<section />}>
          <ScrollAreaContent>
            {shown.length === 0 ? (
              <p className="p-3 text-xs text-muted-foreground">
                {journal.length === 0
                  ? "No changes yet. Use the component, or run a step."
                  : "Nothing from this source yet."}
              </p>
            ) : (
              <table className="w-full text-start font-mono text-xs">
                <thead className="sr-only">
                  <tr>
                    {["Time", "Source", "Component", "Change", "Reason"].map((name) => (
                      <th key={name} scope="col">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {shown.map((entry) => (
                    <Row key={entry.id} entry={entry} />
                  ))}
                </tbody>
              </table>
            )}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollArea>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t px-3 py-1.5">
        <SegmentedControl
          aria-label="Show changes from"
          value={filter}
          onValueChange={(value) => {
            if (isFilter(value)) {
              onFilterChange(value);
            }
          }}
        >
          <SegmentedControlIndicator />
          {filters.map((item) => (
            <SegmentedControlItem key={item.value} value={item.value}>
              {item.label}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        <div className="flex items-center gap-1">
          <CopyButton text={shown.map(describe).join("\n")} label="Copy the entries shown" />
          <Hint label="Empty the journal">
            <Button
              variant="ghost"
              className="aria-disabled:opacity-50"
              aria-disabled={journal.length === 0 || undefined}
              onClick={() => {
                actions.clearJournal();
              }}
            >
              Clear
            </Button>
          </Hint>
        </div>
      </div>
    </div>
  );
};

export { Journal };
export type { Filter };

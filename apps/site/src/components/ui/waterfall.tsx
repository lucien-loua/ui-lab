import { CaretRightIcon } from "@phosphor-icons/react";
import {
  Waterfall as WaterfallPrimitive,
  WaterfallHeaderRow as WaterfallHeaderRowPrimitive,
  WaterfallColumnHeader as WaterfallColumnHeaderPrimitive,
  WaterfallAxis as WaterfallAxisPrimitive,
  WaterfallTick as WaterfallTickPrimitive,
  WaterfallMark as WaterfallMarkPrimitive,
  WaterfallRow as WaterfallRowPrimitive,
  WaterfallRowHeader as WaterfallRowHeaderPrimitive,
  WaterfallIndicator as WaterfallIndicatorPrimitive,
  WaterfallCell as WaterfallCellPrimitive,
  WaterfallBar as WaterfallBarPrimitive,
} from "@ui-sdk/react/waterfall";
import { cx } from "@/lib/cx";

type Span = React.ComponentProps<typeof WaterfallPrimitive>["items"][number];

const flatten = (items: readonly Span[]): Span[] =>
  items.flatMap((item) => [item, ...flatten(item.children ?? [])]);

const relabel = (items: readonly Span[], label: (item: Span) => string): Span[] =>
  items.map((item) => ({
    ...item,
    label: label(item),
    children: item.children === undefined ? undefined : relabel(item.children, label),
  }));

// Left alone, an agent's `setValue` selects a span that doesn't exist, a number or a list
// (vercel-labs/ui#1606), and its `setExpanded` keeps unknown spans (vercel-labs/ui#1617), or the
// letters of a name sent as text. Both are canceled.
const Waterfall = ({
  className,
  items,
  agentLabel,
  onValueChange,
  onExpandedChange,
  ...props
}: React.ComponentProps<typeof WaterfallPrimitive> & {
  // What an agent reads for each span, which otherwise is its name alone: put the times in it. It
  // also becomes the span's `label`, so keep the name first for typeahead, and render the rows.
  agentLabel?: (item: Span) => string;
}) => (
  <WaterfallPrimitive
    className={cx(
      "w-full overflow-auto rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border text-sm",
      className,
    )}
    items={agentLabel === undefined ? items : relabel(items, agentLabel)}
    onValueChange={(value, details) => {
      if (
        details.source === "agent" &&
        value !== null &&
        !flatten(items).some((item) => item.value === value)
      ) {
        details.cancel();
        return;
      }
      onValueChange?.(value, details);
    }}
    onExpandedChange={(expanded, details) => {
      const branches = new Set(
        flatten(items)
          .filter((item) => item.children !== undefined)
          .map((item) => item.value),
      );
      if (details.source === "agent" && !expanded.every((value) => branches.has(value))) {
        details.cancel();
        return;
      }
      onExpandedChange?.(expanded, details);
    }}
    {...props}
  />
);

const WaterfallHeaderRow = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallHeaderRowPrimitive>) => (
  <WaterfallHeaderRowPrimitive
    className={cx("flex h-8 items-center border-b text-xs text-muted-foreground", className)}
    {...props}
  />
);

const WaterfallColumnHeader = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallColumnHeaderPrimitive>) => (
  <WaterfallColumnHeaderPrimitive
    className={cx(
      "shrink-0 px-2 first:w-28 nth-2:w-20 nth-3:relative nth-3:h-full nth-3:flex-1",
      className,
    )}
    {...props}
  />
);

const WaterfallAxis = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallAxisPrimitive>) => (
  <WaterfallAxisPrimitive
    // The axis renders its own ticks, so they are placed from here.
    className={cx(
      "relative h-full w-full *:absolute *:inset-s-(--waterfall-tick) *:top-1/2 *:-translate-y-1/2 *:whitespace-nowrap *:tabular-nums",
      className,
    )}
    {...props}
  />
);

const WaterfallTick = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallTickPrimitive>) => (
  <WaterfallTickPrimitive
    className={cx(
      "absolute inset-s-(--waterfall-tick) top-1/2 -translate-y-1/2 text-xs whitespace-nowrap tabular-nums",
      className,
    )}
    {...props}
  />
);

const WaterfallMark = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallMarkPrimitive>) => (
  <WaterfallMarkPrimitive
    className={cx(
      "absolute inset-y-0 inset-s-(--waterfall-mark) w-px overflow-hidden bg-destructive text-[0]",
      className,
    )}
    {...props}
  />
);

const WaterfallRow = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallRowPrimitive>) => (
  <WaterfallRowPrimitive
    className={cx(
      "flex h-8 items-center border-b last:border-b-0 hover:bg-muted/50 data-selected:bg-muted outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const WaterfallRowHeader = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallRowHeaderPrimitive>) => (
  <WaterfallRowHeaderPrimitive
    className={cx(
      "flex w-28 shrink-0 items-center gap-1.5 truncate pe-2 ps-[calc(var(--waterfall-level)*0.5rem)]",
      className,
    )}
    {...props}
  />
);

const WaterfallIndicator = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof WaterfallIndicatorPrimitive>) => (
  <WaterfallIndicatorPrimitive
    className={cx(
      "text-muted-foreground transition-transform data-expanded:rotate-90 rtl:not-data-expanded:-scale-x-100",
      className,
    )}
    {...props}
  >
    {children ?? <CaretRightIcon aria-hidden />}
  </WaterfallIndicatorPrimitive>
);

const WaterfallCell = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallCellPrimitive>) => (
  <WaterfallCellPrimitive
    className={cx(
      "w-20 shrink-0 px-2 whitespace-nowrap text-muted-foreground tabular-nums",
      className,
    )}
    {...props}
  />
);

const WaterfallBar = ({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallBarPrimitive>) => (
  <WaterfallBarPrimitive
    className={cx(
      "relative mx-2 h-full flex-1 before:absolute before:inset-y-2.5 before:inset-s-(--waterfall-start) before:w-(--waterfall-size) before:min-w-px before:rounded-sm before:bg-primary outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

export {
  Waterfall,
  WaterfallHeaderRow,
  WaterfallColumnHeader,
  WaterfallAxis,
  WaterfallTick,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallIndicator,
  WaterfallCell,
  WaterfallBar,
};

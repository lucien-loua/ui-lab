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

function Waterfall({ className, ...props }: React.ComponentProps<typeof WaterfallPrimitive>) {
  return (
    <WaterfallPrimitive
      className={cx(
        "w-full overflow-auto rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border text-sm",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallHeaderRow({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallHeaderRowPrimitive>) {
  return (
    <WaterfallHeaderRowPrimitive
      className={cx("flex h-8 items-center border-b text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function WaterfallColumnHeader({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallColumnHeaderPrimitive>) {
  return (
    <WaterfallColumnHeaderPrimitive
      className={cx(
        "shrink-0 px-2 first:w-28 nth-2:w-16 nth-3:relative nth-3:h-full nth-3:flex-1",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallAxis({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallAxisPrimitive>) {
  return <WaterfallAxisPrimitive className={cx("relative h-full w-full", className)} {...props} />;
}

function WaterfallTick({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallTickPrimitive>) {
  return (
    <WaterfallTickPrimitive
      className={cx(
        "absolute inset-s-(--waterfall-tick) top-1/2 -translate-y-1/2 text-xs whitespace-nowrap tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallMark({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallMarkPrimitive>) {
  return (
    <WaterfallMarkPrimitive
      className={cx(
        "absolute inset-y-0 inset-s-(--waterfall-mark) w-px overflow-hidden bg-destructive text-[0]",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallRow({ className, ...props }: React.ComponentProps<typeof WaterfallRowPrimitive>) {
  return (
    <WaterfallRowPrimitive
      className={cx(
        "flex h-8 items-center border-b last:border-b-0 hover:bg-muted/50 data-selected:bg-muted outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallRowHeader({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallRowHeaderPrimitive>) {
  return (
    <WaterfallRowHeaderPrimitive
      className={cx(
        "flex w-28 shrink-0 items-center gap-1.5 truncate pe-2 ps-[calc(var(--waterfall-level)*0.5rem)]",
        className,
      )}
      {...props}
    />
  );
}

function WaterfallIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof WaterfallIndicatorPrimitive>) {
  return (
    <WaterfallIndicatorPrimitive
      className={cx(
        "text-muted-foreground transition-transform data-expanded:rotate-90",
        className,
      )}
      {...props}
    >
      {children ?? <CaretRightIcon aria-hidden />}
    </WaterfallIndicatorPrimitive>
  );
}

function WaterfallCell({
  className,
  ...props
}: React.ComponentProps<typeof WaterfallCellPrimitive>) {
  return (
    <WaterfallCellPrimitive
      className={cx("w-16 shrink-0 px-2 text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function WaterfallBar({ className, ...props }: React.ComponentProps<typeof WaterfallBarPrimitive>) {
  return (
    <WaterfallBarPrimitive
      className={cx(
        "relative mx-2 h-full flex-1 before:absolute before:inset-y-2.5 before:inset-s-(--waterfall-start) before:w-(--waterfall-size) before:min-w-px before:rounded-sm before:bg-primary outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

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

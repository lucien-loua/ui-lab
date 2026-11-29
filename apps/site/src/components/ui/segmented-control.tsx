import {
  SegmentedControl as SegmentedControlPrimitive,
  SegmentedControlIndicator as SegmentedControlIndicatorPrimitive,
  SegmentedControlItem as SegmentedControlItemPrimitive,
} from "@ui-sdk/react/segmented-control";
import { cva, type VariantProps } from "class-variance-authority";
import { cx } from "@/lib/cx";

const segmentedControlVariants = cva(
  "relative isolate inline-flex w-fit items-center rounded-lg bg-muted p-[3px] data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col",
  {
    defaultVariants: { size: "default" },
    variants: {
      size: { default: "h-8", sm: "h-7" },
    },
  },
);

function SegmentedControl({
  className,
  size = "default",
  ...props
}: React.ComponentProps<typeof SegmentedControlPrimitive> &
  VariantProps<typeof segmentedControlVariants>) {
  return (
    <SegmentedControlPrimitive
      data-size={size}
      className={cx(segmentedControlVariants({ size }), className)}
      {...props}
    />
  );
}

function SegmentedControlIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlIndicatorPrimitive>) {
  return (
    <SegmentedControlIndicatorPrimitive
      className={cx(
        "absolute top-(--segmented-control-indicator-top) left-(--segmented-control-indicator-left) -z-10 h-(--segmented-control-indicator-height) w-(--segmented-control-indicator-width) rounded-[calc(var(--radius)-3px)] bg-background shadow-sm ring-1 ring-foreground/5 transition-[top,left,width,height] duration-200 ease-out data-[activation-direction=none]:transition-none motion-reduce:transition-none dark:bg-input dark:ring-foreground/10",
        className,
      )}
      {...props}
    />
  );
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof SegmentedControlItemPrimitive>) {
  return (
    <SegmentedControlItemPrimitive
      className={cx(
        "inline-flex h-full items-center justify-center gap-1.5 rounded-[calc(var(--radius)-3px)] px-2 text-sm in-data-[size=sm]:text-xs font-medium text-muted-foreground data-checked:text-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
  segmentedControlVariants,
};

import {
  TimeInput as TimeInputPrimitive,
  TimeInputSegment as TimeInputSegmentPrimitive,
} from "@ui-sdk/react/time-input";
import { cx } from "@/lib/cx";

function TimeInput({ className, ...props }: React.ComponentProps<typeof TimeInputPrimitive>) {
  return (
    <TimeInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors placeholder:text-muted-foreground md:text-sm dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 flex items-center focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function TimeInputSegment({
  className,
  ...props
}: React.ComponentProps<typeof TimeInputSegmentPrimitive>) {
  return (
    <TimeInputSegmentPrimitive
      className={cx(
        "rounded-sm px-0.5 tabular-nums outline-none focus:bg-primary focus:text-primary-foreground data-empty:text-muted-foreground data-[type=literal]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { TimeInput, TimeInputSegment };

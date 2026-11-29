import {
  TimeInput as TimeInputPrimitive,
  TimeInputSegment as TimeInputSegmentPrimitive,
} from "@ui-sdk/react/time-input";
import { cx } from "@/lib/cx";

function TimeInput({ className, ...props }: React.ComponentProps<typeof TimeInputPrimitive>) {
  return (
    <TimeInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 flex items-center focus-within:inset-ring-foreground/50 focus-within:ring-3 focus-within:ring-ring/50",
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

import {
  TimeInput as TimeInputPrimitive,
  TimeInputSegment as TimeInputSegmentPrimitive,
} from "@ui-sdk/react/time-input";
import { cx } from "@/lib/cx";

// The segments are the library's inputs, as wide as the browser makes a size=2 input: they render
// through TimeInputSegment, which sets their width in characters.
const TimeInput = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TimeInputPrimitive>) => (
  <TimeInputPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 flex items-center focus-within:inset-ring-foreground/50 focus-within:ring-3 focus-within:ring-ring/50",
      className,
    )}
    {...props}
  >
    {children ??
      ((state) =>
        state.segments.map((segment) =>
          segment.editable ? (
            <TimeInputSegment key={segment.key} segment={segment} />
          ) : (
            <TimeInputSegment key={segment.key} segment={segment}>
              {segment.text}
            </TimeInputSegment>
          ),
        ))}
  </TimeInputPrimitive>
);

const TimeInputSegment = ({
  className,
  ...props
}: React.ComponentProps<typeof TimeInputSegmentPrimitive>) => (
  <TimeInputSegmentPrimitive
    className={cx(
      "rounded-sm bg-transparent px-0.5 text-center tabular-nums outline-none focus:bg-primary focus:text-primary-foreground data-empty:text-muted-foreground data-[type=literal]:px-0 data-[type=literal]:whitespace-pre data-[type=literal]:text-muted-foreground not-data-[type=literal]:w-[calc(2ch+0.25rem)]",
      className,
    )}
    {...props}
  />
);

export { TimeInput, TimeInputSegment };

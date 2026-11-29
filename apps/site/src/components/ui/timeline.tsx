import {
  Timeline as TimelinePrimitive,
  TimelineItem as TimelineItemPrimitive,
  TimelineMarker as TimelineMarkerPrimitive,
  TimelineConnector as TimelineConnectorPrimitive,
  TimelineTitle as TimelineTitlePrimitive,
  TimelineTime as TimelineTimePrimitive,
  TimelineDescription as TimelineDescriptionPrimitive,
} from "@ui-sdk/react/timeline";
import { cx } from "@/lib/cx";

function Timeline({ className, ...props }: React.ComponentProps<typeof TimelinePrimitive>) {
  return <TimelinePrimitive className={cx("flex flex-col", className)} {...props} />;
}

function TimelineItem({ className, ...props }: React.ComponentProps<typeof TimelineItemPrimitive>) {
  return (
    <TimelineItemPrimitive
      className={cx(
        "relative grid grid-cols-[1rem_1fr] gap-x-3 pb-6 last:pb-0 [&>:not([data-slot=timeline-marker],[data-slot=timeline-connector])]:col-start-2",
        className,
      )}
      {...props}
    />
  );
}

function TimelineMarker({
  className,
  ...props
}: React.ComponentProps<typeof TimelineMarkerPrimitive>) {
  return (
    <TimelineMarkerPrimitive
      className={cx(
        "col-start-1 row-start-1 mt-0.5 size-3 justify-self-center rounded-full border-2 border-transparent inset-ring-2 inset-ring-border bg-background data-complete:inset-ring-primary data-complete:bg-primary data-current:inset-ring-primary",
        className,
      )}
      {...props}
    />
  );
}

function TimelineConnector({
  className,
  ...props
}: React.ComponentProps<typeof TimelineConnectorPrimitive>) {
  return (
    <TimelineConnectorPrimitive
      className={cx("absolute start-[calc(0.5rem-0.5px)] top-4 bottom-0 w-px bg-border", className)}
      {...props}
    />
  );
}

function TimelineTitle({
  className,
  ...props
}: React.ComponentProps<typeof TimelineTitlePrimitive>) {
  return <TimelineTitlePrimitive className={cx("text-sm font-medium", className)} {...props} />;
}

function TimelineTime({ className, ...props }: React.ComponentProps<typeof TimelineTimePrimitive>) {
  return (
    <TimelineTimePrimitive className={cx("text-xs text-muted-foreground", className)} {...props} />
  );
}

function TimelineDescription({
  className,
  ...props
}: React.ComponentProps<typeof TimelineDescriptionPrimitive>) {
  return (
    <TimelineDescriptionPrimitive
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Timeline,
  TimelineItem,
  TimelineMarker,
  TimelineConnector,
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
};

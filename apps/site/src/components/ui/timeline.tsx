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

const Timeline = ({ className, ...props }: React.ComponentProps<typeof TimelinePrimitive>) => (
  <TimelinePrimitive className={cx("flex flex-col", className)} {...props} />
);

const TimelineItem = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineItemPrimitive>) => (
  <TimelineItemPrimitive
    className={cx(
      "relative grid grid-cols-[1rem_1fr] gap-x-3 rounded-md pb-6 outline-none last:pb-0 focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 [&>:not([data-slot=timeline-marker],[data-slot=timeline-connector])]:col-start-2",
      className,
    )}
    {...props}
  />
);

const TimelineMarker = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineMarkerPrimitive>) => (
  <TimelineMarkerPrimitive
    className={cx(
      "col-start-1 row-start-1 mt-0.5 size-3 justify-self-center rounded-none border-2 border-transparent inset-ring-2 inset-ring-border bg-background data-complete:inset-ring-primary data-complete:bg-primary data-current:inset-ring-primary",
      className,
    )}
    {...props}
  />
);

const TimelineConnector = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineConnectorPrimitive>) => (
  <TimelineConnectorPrimitive
    className={cx("absolute inset-s-[calc(0.5rem-0.5px)] top-4 bottom-0 w-px bg-border", className)}
    {...props}
  />
);

const TimelineTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineTitlePrimitive>) => (
  <TimelineTitlePrimitive className={cx("text-sm font-medium", className)} {...props} />
);

const TimelineTime = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineTimePrimitive>) => (
  <TimelineTimePrimitive className={cx("text-xs text-muted-foreground", className)} {...props} />
);

const TimelineDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof TimelineDescriptionPrimitive>) => (
  <TimelineDescriptionPrimitive
    className={cx("text-sm text-muted-foreground", className)}
    {...props}
  />
);

export {
  Timeline,
  TimelineItem,
  TimelineMarker,
  TimelineConnector,
  TimelineTitle,
  TimelineTime,
  TimelineDescription,
};

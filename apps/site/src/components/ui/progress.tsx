import {
  Progress as ProgressPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  ProgressValue as ProgressValuePrimitive,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressIndicator as ProgressIndicatorPrimitive,
} from "@ui-sdk/react/progress";
import { cx } from "@/lib/cx";

const Progress = ({ className, ...props }: React.ComponentProps<typeof ProgressPrimitive>) => (
  <ProgressPrimitive
    className={cx("flex w-full flex-wrap justify-between gap-2", className)}
    {...props}
  />
);

const ProgressLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) => (
  <ProgressLabelPrimitive className={cx("text-sm font-medium", className)} {...props} />
);

const ProgressValue = ({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) => (
  <ProgressValuePrimitive
    className={cx("text-sm text-muted-foreground tabular-nums", className)}
    {...props}
  />
);

const ProgressTrack = ({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) => (
  <ProgressTrackPrimitive
    className={cx("relative h-1 w-full overflow-hidden rounded-none bg-muted", className)}
    {...props}
  />
);

const ProgressIndicator = ({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) => (
  <ProgressIndicatorPrimitive
    className={cx(
      "block h-full bg-primary transition-[width] data-indeterminate:w-full data-indeterminate:animate-pulse",
      className,
    )}
    {...props}
  />
);

export { Progress, ProgressLabel, ProgressValue, ProgressTrack, ProgressIndicator };

import {
  Progress as ProgressPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  ProgressValue as ProgressValuePrimitive,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressIndicator as ProgressIndicatorPrimitive,
} from "@ui-sdk/react/progress";
import { cx } from "@/lib/cx";

function Progress({ className, ...props }: React.ComponentProps<typeof ProgressPrimitive>) {
  return (
    <ProgressPrimitive
      className={cx("flex w-full flex-wrap justify-between gap-2", className)}
      {...props}
    />
  );
}

function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) {
  return <ProgressLabelPrimitive className={cx("text-sm font-medium", className)} {...props} />;
}

function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      className={cx("text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) {
  return (
    <ProgressTrackPrimitive
      className={cx("relative h-1 w-full overflow-hidden rounded-full bg-muted", className)}
      {...props}
    />
  );
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) {
  return (
    <ProgressIndicatorPrimitive
      className={cx(
        "block h-full bg-primary transition-[width] data-indeterminate:w-full data-indeterminate:animate-pulse",
        className,
      )}
      {...props}
    />
  );
}

export { Progress, ProgressLabel, ProgressValue, ProgressTrack, ProgressIndicator };

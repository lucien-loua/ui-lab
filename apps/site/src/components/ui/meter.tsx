import {
  Meter as MeterPrimitive,
  MeterLabel as MeterLabelPrimitive,
  MeterValue as MeterValuePrimitive,
  MeterTrack as MeterTrackPrimitive,
  MeterIndicator as MeterIndicatorPrimitive,
} from "@ui-sdk/react/meter";
import { cx } from "@/lib/cx";

function Meter({ className, ...props }: React.ComponentProps<typeof MeterPrimitive>) {
  return (
    <MeterPrimitive
      className={cx("flex w-full flex-wrap justify-between gap-2", className)}
      {...props}
    />
  );
}

function MeterLabel({ className, ...props }: React.ComponentProps<typeof MeterLabelPrimitive>) {
  return <MeterLabelPrimitive className={cx("text-sm font-medium", className)} {...props} />;
}

function MeterValue({ className, ...props }: React.ComponentProps<typeof MeterValuePrimitive>) {
  return (
    <MeterValuePrimitive
      className={cx("text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function MeterTrack({ className, ...props }: React.ComponentProps<typeof MeterTrackPrimitive>) {
  return (
    <MeterTrackPrimitive
      className={cx("relative h-1 w-full overflow-hidden rounded-none bg-muted", className)}
      {...props}
    />
  );
}

function MeterIndicator({
  className,
  ...props
}: React.ComponentProps<typeof MeterIndicatorPrimitive>) {
  return (
    <MeterIndicatorPrimitive
      className={cx("block h-full bg-primary transition-[width]", className)}
      {...props}
    />
  );
}

export { Meter, MeterLabel, MeterValue, MeterTrack, MeterIndicator };

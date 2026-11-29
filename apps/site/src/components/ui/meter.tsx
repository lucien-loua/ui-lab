import {
  Meter as MeterPrimitive,
  MeterLabel as MeterLabelPrimitive,
  MeterValue as MeterValuePrimitive,
  MeterTrack as MeterTrackPrimitive,
  MeterIndicator as MeterIndicatorPrimitive,
} from "@ui-sdk/react/meter";
import { cx } from "@/lib/cx";

const Meter = ({ className, ...props }: React.ComponentProps<typeof MeterPrimitive>) => (
  <MeterPrimitive
    className={cx("flex w-full flex-wrap justify-between gap-2", className)}
    {...props}
  />
);

const MeterLabel = ({ className, ...props }: React.ComponentProps<typeof MeterLabelPrimitive>) => (
  <MeterLabelPrimitive className={cx("text-sm font-medium", className)} {...props} />
);

const MeterValue = ({ className, ...props }: React.ComponentProps<typeof MeterValuePrimitive>) => (
  <MeterValuePrimitive
    className={cx("text-sm text-muted-foreground tabular-nums", className)}
    {...props}
  />
);

const MeterTrack = ({ className, ...props }: React.ComponentProps<typeof MeterTrackPrimitive>) => (
  <MeterTrackPrimitive
    className={cx("relative h-1 w-full overflow-hidden rounded-none bg-muted", className)}
    {...props}
  />
);

const MeterIndicator = ({
  className,
  ...props
}: React.ComponentProps<typeof MeterIndicatorPrimitive>) => (
  <MeterIndicatorPrimitive
    className={cx("block h-full bg-primary transition-[width]", className)}
    {...props}
  />
);

export { Meter, MeterLabel, MeterValue, MeterTrack, MeterIndicator };

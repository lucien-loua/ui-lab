import {
  Slider as SliderPrimitive,
  SliderValue as SliderValuePrimitive,
  SliderControl as SliderControlPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
} from "@ui-sdk/react/slider";
import { cx } from "@/lib/cx";

function Slider({ className, ...props }: React.ComponentProps<typeof SliderPrimitive>) {
  return (
    <SliderPrimitive
      className={cx(
        "flex w-full flex-col gap-2 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function SliderValue({ className, ...props }: React.ComponentProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      className={cx("text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    />
  );
}

function SliderControl({
  className,
  ...props
}: React.ComponentProps<typeof SliderControlPrimitive>) {
  return (
    <SliderControlPrimitive
      className={cx(
        "relative flex h-4 w-full touch-none items-center select-none data-[orientation=vertical]:h-40 data-[orientation=vertical]:w-4 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function SliderTrack({ className, ...props }: React.ComponentProps<typeof SliderTrackPrimitive>) {
  return (
    <SliderTrackPrimitive
      className={cx(
        "relative h-1 w-full rounded-none bg-muted data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
        className,
      )}
      {...props}
    />
  );
}

function SliderIndicator({
  className,
  ...props
}: React.ComponentProps<typeof SliderIndicatorPrimitive>) {
  return (
    <SliderIndicatorPrimitive
      className={cx(
        "rounded-none bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
        className,
      )}
      {...props}
    />
  );
}

function SliderThumb({ className, ...props }: React.ComponentProps<typeof SliderThumbPrimitive>) {
  return (
    <SliderThumbPrimitive
      className={cx(
        "size-3 rounded-none border border-transparent inset-ring bg-clip-padding inset-ring-foreground/50 bg-white ring-ring/50 transition-shadow hover:ring-3 has-focus-visible:ring-3 data-dragging:ring-3",
        className,
      )}
      {...props}
    />
  );
}

export { Slider, SliderValue, SliderControl, SliderTrack, SliderIndicator, SliderThumb };

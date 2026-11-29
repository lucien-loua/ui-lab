import {
  Slider as SliderPrimitive,
  SliderValue as SliderValuePrimitive,
  SliderControl as SliderControlPrimitive,
  SliderTrack as SliderTrackPrimitive,
  SliderIndicator as SliderIndicatorPrimitive,
  SliderThumb as SliderThumbPrimitive,
} from "@ui-sdk/react/slider";
import { cx } from "@/lib/cx";

// ui-sdk lets `setValue`, which agents call, give a range text or the wrong number of values:
// the step succeeds and the thumbs break: vercel-labs/ui#1539.
function fits(next: number | number[], current: number | number[]) {
  const values = [next].flat();
  return (
    Array.isArray(next) === Array.isArray(current) &&
    values.length === [current].flat().length &&
    values.every((value) => Number.isFinite(value))
  );
}

function Slider({
  className,
  onValueChange,
  ...props
}: React.ComponentProps<typeof SliderPrimitive>) {
  const shape = props.value ?? props.defaultValue ?? 0;
  return (
    <SliderPrimitive
      className={cx(
        "flex w-full flex-col gap-2 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onValueChange={(value, details) => {
        if (details.reason === "imperative" && !fits(value, shape)) {
          details.cancel();
          return;
        }
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

// A range of numbers reads backwards in a right-to-left page, so its text alone is isolated:
// `dir` on the part would also flip the side it's placed on.
function SliderValue({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SliderValuePrimitive>) {
  return (
    <SliderValuePrimitive
      className={cx("text-sm text-muted-foreground tabular-nums", className)}
      {...props}
    >
      {children ?? ((state) => <bdi dir="ltr">{state.text}</bdi>)}
    </SliderValuePrimitive>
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
        "relative h-1 w-full rounded-none bg-foreground/45 data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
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
        // The invisible square around the thumb makes a 24px target.
        "size-3 rounded-none border border-transparent inset-ring bg-clip-padding inset-ring-foreground/60 bg-white ring-ring/50 transition-shadow duration-150 ease-out after:absolute after:-inset-1.5 hover:ring-3 has-focus-visible:inset-ring-foreground has-focus-visible:ring-3 data-dragging:ring-3 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Slider, SliderValue, SliderControl, SliderTrack, SliderIndicator, SliderThumb };

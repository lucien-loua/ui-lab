import {
  ColorPicker as ColorPickerPrimitive,
  ColorPickerArea as ColorPickerAreaPrimitive,
  ColorPickerAreaCanvas as ColorPickerAreaCanvasPrimitive,
  ColorPickerAreaThumb as ColorPickerAreaThumbPrimitive,
  ColorPickerSlider as ColorPickerSliderPrimitive,
  ColorPickerSliderThumb as ColorPickerSliderThumbPrimitive,
  ColorPickerSwatch as ColorPickerSwatchPrimitive,
  ColorPickerInput as ColorPickerInputPrimitive,
  ColorPickerChannelInput as ColorPickerChannelInputPrimitive,
  ColorPickerEyeDropper as ColorPickerEyeDropperPrimitive,
  ColorPickerSwatches as ColorPickerSwatchesPrimitive,
  ColorPickerSwatchItem as ColorPickerSwatchItemPrimitive,
} from "@ui-sdk/react/color-picker";
import { cx } from "@/lib/cx";

function ColorPicker({ className, ...props }: React.ComponentProps<typeof ColorPickerPrimitive>) {
  return <ColorPickerPrimitive className={cx("flex w-64 flex-col gap-3", className)} {...props} />;
}

function ColorPickerArea({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaPrimitive>) {
  return (
    <ColorPickerAreaPrimitive
      className={cx(
        "relative h-40 w-full rounded-lg [background:var(--color-area-background)]",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerAreaCanvas({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaCanvasPrimitive>) {
  return (
    <ColorPickerAreaCanvasPrimitive className={cx("size-full rounded-lg", className)} {...props} />
  );
}

function ColorPickerAreaThumb({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerAreaThumbPrimitive>) {
  return (
    <ColorPickerAreaThumbPrimitive
      className={cx(
        "size-4 rounded-full border-2 border-transparent inset-ring-2 inset-ring-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/30 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerSlider({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSliderPrimitive>) {
  return (
    <ColorPickerSliderPrimitive
      className={cx(
        "relative h-3 w-full rounded-full [background:var(--color-slider-background)]",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerSliderThumb({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSliderThumbPrimitive>) {
  return (
    <ColorPickerSliderThumbPrimitive
      className={cx(
        "top-1/2 size-4 rounded-full border-2 border-transparent inset-ring-2 inset-ring-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/30 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerSwatch({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchPrimitive>) {
  return (
    <ColorPickerSwatchPrimitive
      className={cx(
        "size-8 rounded-md bg-(--color-picker-color) ring-1 ring-foreground/5 dark:ring-foreground/10",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerInput({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerInputPrimitive>) {
  return (
    <ColorPickerInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerChannelInput({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerChannelInputPrimitive>) {
  return (
    <ColorPickerChannelInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerEyeDropper({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerEyeDropperPrimitive>) {
  return (
    <ColorPickerEyeDropperPrimitive
      className={cx(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerSwatches({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchesPrimitive>) {
  return (
    <ColorPickerSwatchesPrimitive className={cx("flex flex-wrap gap-2", className)} {...props} />
  );
}

function ColorPickerSwatchItem({
  className,
  ...props
}: React.ComponentProps<typeof ColorPickerSwatchItemPrimitive>) {
  return (
    <ColorPickerSwatchItemPrimitive
      className={cx(
        "size-6 rounded-md bg-(--color-picker-color) ring-1 ring-foreground/5 dark:ring-foreground/10 data-selected:ring-2 data-selected:ring-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerInput,
  ColorPickerChannelInput,
  ColorPickerEyeDropper,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
};

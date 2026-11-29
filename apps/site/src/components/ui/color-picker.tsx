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
  createColorPickerController,
} from "@ui-sdk/react/color-picker";
import { EyedropperIcon } from "@phosphor-icons/react";
import type { ColorFormat } from "@ui-sdk/react/color";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
        "size-4 rounded-none border-2 border-transparent inset-ring-2 inset-ring-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/30 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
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
        "relative h-3 w-full rounded-none [background:var(--color-slider-background)]",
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
        "top-1/2 size-4 rounded-none border-2 border-transparent inset-ring-2 inset-ring-white bg-(--color-picker-color) shadow-sm ring-1 ring-black/30 has-focus-visible:ring-3 has-focus-visible:ring-ring/50 -translate-y-1/2 translate-x-[calc(var(--color-slider-thumb-position)*-1)] rtl:translate-x-(--color-slider-thumb-position)",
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
        "size-8 shrink-0 rounded-md bg-(--color-picker-color) ring-1 ring-foreground/5 dark:ring-foreground/10",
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
        "inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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

const colorFormats: { label: string; value: ColorFormat }[] = [
  { label: "Hex", value: "hex" },
  { label: "RGB", value: "srgb" },
  { label: "HSL", value: "hsl" },
  { label: "OKLCH", value: "oklch" },
];

const colorPresets = [
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#0ea5e9",
  "#6366f1",
  "#a855f7",
  "#ec4899",
];

type ColorPickerPanelProps = Omit<
  React.ComponentProps<typeof ColorPickerPrimitive>,
  "children" | "format" | "popover"
> & {
  defaultFormat?: ColorFormat;
  formats?: { label: string; value: ColorFormat }[];
  // An empty list hides the presets.
  presets?: string[];
  // Shows the editor in the page instead of in a popover opened from a button.
  inline?: boolean;
  labels?: { format?: string; color?: string; eyeDropper?: string; presets?: string };
};

// The whole picker, in a popover by default: area, eyedropper, hue and alpha, format, value and presets.
function ColorPickerPanel({
  defaultFormat = "hex",
  formats = colorFormats,
  presets = colorPresets,
  inline = false,
  labels,
  controller: given,
  value,
  defaultValue,
  onValueChange,
  space,
  className,
  ...props
}: ColorPickerPanelProps) {
  const [own] = useState(createColorPickerController);
  const controller = given ?? own;
  const [format, setFormat] = useState(defaultFormat);
  const [shown, setShown] = useState(value ?? defaultValue ?? "#000000");
  const mounted = useRef(false);
  // The picker writes a new format on its next change: set the color again to rewrite it now.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    controller.setValue(controller.getValue());
  }, [format, controller]);

  const editor = (
    <>
      <ColorPickerArea>
        {space === "oklch" && <ColorPickerAreaCanvas />}
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <div className="flex items-center gap-2">
        <ColorPickerEyeDropper
          aria-label={labels?.eyeDropper ?? "Pick from the screen"}
          className="data-unsupported:hidden"
        >
          <EyedropperIcon aria-hidden />
        </ColorPickerEyeDropper>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <ColorPickerSlider channel="hue">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
          <ColorPickerSlider channel="alpha">
            <ColorPickerSliderThumb />
          </ColorPickerSlider>
        </div>
        <ColorPickerSwatch />
      </div>
      <div className="flex items-center gap-2">
        <Select
          items={formats}
          value={format}
          onValueChange={(next) => next && setFormat(next as ColorFormat)}
        >
          <SelectLabel className="sr-only">{labels?.format ?? "Format"}</SelectLabel>
          <SelectTrigger className="w-24 min-w-0 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {formats.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
                <SelectItemIndicator />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ColorPickerInput
          aria-label={labels?.color ?? "Color"}
          className="font-mono text-xs md:text-xs"
        />
      </div>
      {presets.length > 0 && (
        <ColorPickerSwatches
          aria-label={labels?.presets ?? "Presets"}
          className="grid grid-cols-8 gap-2"
        >
          {presets.map((preset) => (
            <ColorPickerSwatchItem
              key={preset}
              value={preset}
              className="aspect-square size-auto"
            />
          ))}
        </ColorPickerSwatches>
      )}
    </>
  );

  return (
    <ColorPicker
      {...props}
      value={value}
      defaultValue={defaultValue}
      space={space}
      format={format}
      controller={controller}
      className={cx(inline ? "w-80" : "w-full", className)}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.canceled) setShown(next);
      }}
    >
      {!inline ? (
        <Popover>
          <PopoverTrigger className="w-full justify-start gap-2 ps-1.75 font-mono">
            <ColorPickerSwatch className="size-4" />
            <span className="truncate">{value ?? shown}</span>
          </PopoverTrigger>
          <PopoverContent className="flex w-80 flex-col gap-3 p-3">{editor}</PopoverContent>
        </Popover>
      ) : (
        editor
      )}
    </ColorPicker>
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
  ColorPickerPanel,
};

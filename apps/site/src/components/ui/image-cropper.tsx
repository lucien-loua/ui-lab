import {
  ImageCropper as ImageCropperPrimitive,
  ImageCropperViewport as ImageCropperViewportPrimitive,
  ImageCropperImage as ImageCropperImagePrimitive,
  ImageCropperSelection as ImageCropperSelectionPrimitive,
  ImageCropperGrid as ImageCropperGridPrimitive,
  ImageCropperHandle as ImageCropperHandlePrimitive,
  ImageCropperZoom as ImageCropperZoomPrimitive,
  ImageCropperRotate as ImageCropperRotatePrimitive,
  ImageCropperFlip as ImageCropperFlipPrimitive,
} from "@ui-sdk/react/image-cropper";
import { cx } from "@/lib/cx";

// Left alone, ui-sdk's `setCrop` takes an incomplete crop from an agent and turns it into `NaN`
// (vercel-labs/ui#1597). A canceled change reads as success (vercel-labs/ui#1600), so this throws:
// the step fails with this sentence and the crop stays.
const ImageCropper = ({
  className,
  onCropChange,
  ...props
}: React.ComponentProps<typeof ImageCropperPrimitive>) => (
  <ImageCropperPrimitive
    className={cx("flex w-full flex-col items-center gap-3", className)}
    onCropChange={(crop, details) => {
      if (
        details.source === "agent" &&
        ![crop.x, crop.y, crop.width, crop.height].every(Number.isFinite)
      ) {
        throw new TypeError("A crop needs x, y, width and height as numbers.");
      }
      onCropChange?.(crop, details);
    }}
    {...props}
  />
);

const ImageCropperViewport = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperViewportPrimitive>) => (
  <ImageCropperViewportPrimitive
    className={cx("relative h-72 w-full overflow-hidden rounded-lg bg-muted", className)}
    {...props}
  />
);

const ImageCropperImage = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperImagePrimitive>) => (
  <ImageCropperImagePrimitive className={cx("max-w-none select-none", className)} {...props} />
);

const ImageCropperSelection = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperSelectionPrimitive>) => (
  <ImageCropperSelectionPrimitive
    className={cx(
      "border border-transparent inset-ring bg-clip-padding inset-ring-white shadow-[0_0_0_9999px_rgb(0_0_0/0.5)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[shape=round]:rounded-full",
      className,
    )}
    {...props}
  />
);

const ImageCropperGrid = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperGridPrimitive>) => (
  <ImageCropperGridPrimitive
    className={cx(
      "size-full bg-[linear-gradient(to_right,transparent_33%,rgb(255_255_255/0.4)_33%,transparent_calc(33%+1px),transparent_66%,rgb(255_255_255/0.4)_66%,transparent_calc(66%+1px)),linear-gradient(to_bottom,transparent_33%,rgb(255_255_255/0.4)_33%,transparent_calc(33%+1px),transparent_66%,rgb(255_255_255/0.4)_66%,transparent_calc(66%+1px))]",
      className,
    )}
    {...props}
  />
);

const ImageCropperHandle = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperHandlePrimitive>) => (
  <ImageCropperHandlePrimitive
    className={cx(
      "size-3 -translate-1/2 data-disabled:hidden rounded-none before:absolute before:-inset-1.5 border border-transparent inset-ring bg-clip-padding inset-ring-black/30 bg-white outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const ImageCropperZoom = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperZoomPrimitive>) => (
  <ImageCropperZoomPrimitive
    className={cx(
      "h-6 w-full accent-primary outline-none disabled:opacity-50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const ImageCropperRotate = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperRotatePrimitive>) => (
  <ImageCropperRotatePrimitive
    className={cx(
      "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const ImageCropperFlip = ({
  className,
  ...props
}: React.ComponentProps<typeof ImageCropperFlipPrimitive>) => (
  <ImageCropperFlipPrimitive
    className={cx(
      "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

export {
  ImageCropper,
  ImageCropperViewport,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperZoom,
  ImageCropperRotate,
  ImageCropperFlip,
};

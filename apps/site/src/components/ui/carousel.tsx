import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import {
  Carousel as CarouselPrimitive,
  CarouselViewport as CarouselViewportPrimitive,
  CarouselContent as CarouselContentPrimitive,
  CarouselItem as CarouselItemPrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselIndicatorGroup as CarouselIndicatorGroupPrimitive,
  CarouselIndicator as CarouselIndicatorPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
} from "@ui-sdk/react/carousel";
import { cx } from "@/lib/cx";

function Carousel({ className, ...props }: React.ComponentProps<typeof CarouselPrimitive>) {
  return (
    <CarouselPrimitive
      className={cx("relative flex w-full flex-wrap items-center justify-center gap-2", className)}
      {...props}
    />
  );
}

function CarouselViewport({
  className,
  ...props
}: React.ComponentProps<typeof CarouselViewportPrimitive>) {
  return (
    <CarouselViewportPrimitive
      className={cx("w-full [scrollbar-width:none]", className)}
      {...props}
    />
  );
}

function CarouselContent({
  className,
  ...props
}: React.ComponentProps<typeof CarouselContentPrimitive>) {
  return (
    <CarouselContentPrimitive
      className={cx("flex gap-4 data-[orientation=vertical]:flex-col", className)}
      {...props}
    />
  );
}

function CarouselItem({ className, ...props }: React.ComponentProps<typeof CarouselItemPrimitive>) {
  return <CarouselItemPrimitive className={cx("min-w-0 basis-full", className)} {...props} />;
}

function CarouselPrevious({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselPreviousPrimitive>) {
  return (
    <CarouselPreviousPrimitive
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8 rounded-full",
        className,
      )}
      {...props}
    >
      {children ?? <CaretLeftIcon aria-hidden className="rtl:rotate-180" />}
    </CarouselPreviousPrimitive>
  );
}

function CarouselNext({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselNextPrimitive>) {
  return (
    <CarouselNextPrimitive
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8 rounded-full",
        className,
      )}
      {...props}
    >
      {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
    </CarouselNextPrimitive>
  );
}

function CarouselIndicatorGroup({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorGroupPrimitive>) {
  return <CarouselIndicatorGroupPrimitive className={cx("flex gap-1.5", className)} {...props} />;
}

function CarouselIndicator({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorPrimitive>) {
  return (
    <CarouselIndicatorPrimitive
      className={cx(
        "size-2 rounded-full bg-input data-selected:bg-primary outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function CarouselPlayToggle({
  className,
  ...props
}: React.ComponentProps<typeof CarouselPlayTogglePrimitive>) {
  return (
    <CarouselPlayTogglePrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  Carousel,
  CarouselViewport,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselIndicatorGroup,
  CarouselIndicator,
  CarouselPlayToggle,
};

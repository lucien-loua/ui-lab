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

// Left alone, ui-sdk's setPage takes a page between two, like 2.5, which no control can pick. An
// agent's change to one is canceled.
const Carousel = ({
  className,
  onPageChange,
  ...props
}: React.ComponentProps<typeof CarouselPrimitive>) => (
  <CarouselPrimitive
    className={cx("relative flex w-full flex-wrap items-center justify-center gap-2", className)}
    onPageChange={(page, details) => {
      if (details.source === "agent" && !Number.isInteger(page)) {
        details.cancel();
        return;
      }
      onPageChange?.(page, details);
    }}
    {...props}
  />
);

const CarouselViewport = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselViewportPrimitive>) => (
  <CarouselViewportPrimitive
    className={cx(
      "w-full scrollbar-none outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const CarouselContent = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselContentPrimitive>) => (
  <CarouselContentPrimitive
    className={cx("flex gap-4 data-[orientation=vertical]:flex-col", className)}
    {...props}
  />
);

const CarouselItem = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselItemPrimitive>) => (
  <CarouselItemPrimitive className={cx("min-w-0 basis-full", className)} {...props} />
);

const CarouselPrevious = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselPreviousPrimitive>) => (
  <CarouselPreviousPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center gap-1.5 border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8 rounded-none",
      className,
    )}
    {...props}
  >
    {children ?? <CaretLeftIcon aria-hidden className="rtl:rotate-180" />}
  </CarouselPreviousPrimitive>
);

const CarouselNext = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CarouselNextPrimitive>) => (
  <CarouselNextPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center gap-1.5 border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8 rounded-none",
      className,
    )}
    {...props}
  >
    {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
  </CarouselNextPrimitive>
);

const CarouselIndicatorGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorGroupPrimitive>) => (
  <CarouselIndicatorGroupPrimitive className={cx("flex gap-4", className)} {...props} />
);

const CarouselIndicator = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselIndicatorPrimitive>) => (
  <CarouselIndicatorPrimitive
    className={cx(
      "relative size-2 rounded-none bg-input data-selected:bg-primary outline-none after:absolute after:-inset-2 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const CarouselPlayToggle = ({
  className,
  ...props
}: React.ComponentProps<typeof CarouselPlayTogglePrimitive>) => (
  <CarouselPlayTogglePrimitive
    className={cx(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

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

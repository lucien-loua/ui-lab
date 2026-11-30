import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import {
  ScrollArea as ScrollAreaPrimitive,
  ScrollAreaViewport as ScrollAreaViewportPrimitive,
  ScrollAreaContent as ScrollAreaContentPrimitive,
  ScrollAreaScrollbar as ScrollAreaScrollbarPrimitive,
  ScrollAreaThumb as ScrollAreaThumbPrimitive,
  ScrollAreaCorner as ScrollAreaCornerPrimitive,
  ScrollAreaScrollToEnd as ScrollAreaScrollToEndPrimitive,
} from "@ui-sdk/react/scroll-area";
import { cx } from "@/lib/cx";

const ScrollArea = ({ className, ...props }: React.ComponentProps<typeof ScrollAreaPrimitive>) => (
  <ScrollAreaPrimitive className={cx("relative overflow-hidden", className)} {...props} />
);

const ScrollAreaViewport = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaViewportPrimitive>) => (
  <ScrollAreaViewportPrimitive
    className={cx(
      "relative size-full rounded-[inherit] outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const ScrollAreaContent = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaContentPrimitive>) => (
  <ScrollAreaContentPrimitive className={cx("", className)} {...props} />
);

const ScrollAreaScrollbar = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaScrollbarPrimitive>) => (
  <ScrollAreaScrollbarPrimitive
    className={cx(
      "flex touch-none p-px opacity-0 transition-opacity select-none data-visible:opacity-100 data-[orientation=horizontal]:h-2.5 data-[orientation=horizontal]:flex-col data-[orientation=vertical]:w-2.5",
      className,
    )}
    {...props}
  />
);

const ScrollAreaThumb = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaThumbPrimitive>) => (
  <ScrollAreaThumbPrimitive
    className={cx("relative flex-1 rounded-none bg-foreground/45", className)}
    {...props}
  />
);

const ScrollAreaCorner = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaCornerPrimitive>) => (
  <ScrollAreaCornerPrimitive className={cx("", className)} {...props} />
);

// Left alone, an agent can't press a `ScrollAreaScrollToEnd`: vercel-labs/ui#1655.
const ScrollAreaScrollToEnd = ({
  className,
  ...props
}: React.ComponentProps<typeof ScrollAreaScrollToEndPrimitive>) => (
  <ButtonPrimitive
    render={
      <ScrollAreaScrollToEndPrimitive
        className={cx(
          "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:focus-visible:inset-ring-foreground/50 outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
        )}
        {...props}
      />
    }
  />
);

export { createScrollAreaController } from "@ui-sdk/react/scroll-area";

export {
  ScrollArea,
  ScrollAreaViewport,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
  ScrollAreaScrollToEnd,
};

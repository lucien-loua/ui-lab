import { XIcon } from "@phosphor-icons/react";
import {
  ToastRegion as ToastRegionPrimitive,
  Toast as ToastPrimitive,
  ToastTitle as ToastTitlePrimitive,
  ToastDescription as ToastDescriptionPrimitive,
  ToastAction as ToastActionPrimitive,
  ToastClose as ToastClosePrimitive,
} from "@ui-sdk/react/toast";
import { cx } from "@/lib/cx";

const ToastRegion = ({
  className,
  ...props
}: React.ComponentProps<typeof ToastRegionPrimitive>) => (
  <ToastRegionPrimitive
    className={cx(
      "m-4 data-[align=center]:mx-0 h-(--toast-front-height) w-89 max-w-[calc(100vw-2rem)] data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*12px)]",
      className,
    )}
    {...props}
  />
);

const Toast = ({ className, ...props }: React.ComponentProps<typeof ToastPrimitive>) => (
  <ToastPrimitive
    className={cx(
      "absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] grid h-(--toast-height) grid-cols-[1fr_auto_auto] content-center items-center gap-x-3 gap-y-1 overflow-hidden rounded-lg p-4 border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none [--d:-1] in-data-[side=top]:[--d:1] [--y:calc(var(--d)*var(--toast-index)*12px)] scale-[calc(1-var(--toast-index)*0.05)] [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] transition-[translate,scale,opacity,height] duration-300 ease-out data-ending-style:duration-150 select-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 dark:focus-visible:ring-ring/50 not-data-front:not-data-expanded:h-(--toast-front-height) data-expanded:[--y:calc(var(--d)*(var(--toast-offset)+var(--toast-index)*12px))] data-expanded:scale-[1] data-ending-style:opacity-0 motion-safe:data-ending-style:[--y:calc(var(--d)*-100%)] data-starting-style:transition-none motion-safe:data-starting-style:data-front:[--y:calc(var(--d)*-100%)] motion-reduce:data-starting-style:data-front:opacity-0 data-starting-style:not-data-front:opacity-0 data-swiping:transition-none in-data-[side=top]:top-0 in-data-[side=top]:bottom-auto motion-reduce:transition-opacity",
      className,
    )}
    {...props}
  />
);

const ToastTitle = ({ className, ...props }: React.ComponentProps<typeof ToastTitlePrimitive>) => (
  <ToastTitlePrimitive className={cx("col-start-1 text-sm font-medium", className)} {...props} />
);

const ToastDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof ToastDescriptionPrimitive>) => (
  <ToastDescriptionPrimitive
    className={cx("col-start-1 text-sm text-muted-foreground", className)}
    {...props}
  />
);

const ToastAction = ({
  className,
  ...props
}: React.ComponentProps<typeof ToastActionPrimitive>) => (
  <ToastActionPrimitive
    className={
      props.render
        ? className
        : cx(
            "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 col-start-2 row-span-2 row-start-1",
            className,
          )
    }
    {...props}
  />
);

const ToastClose = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToastClosePrimitive>) => (
  <ToastClosePrimitive
    className={cx(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 col-start-3 row-span-2 row-start-1",
      className,
    )}
    {...props}
  >
    {children ?? <XIcon aria-hidden />}
  </ToastClosePrimitive>
);

export { ToastRegion, Toast, ToastTitle, ToastDescription, ToastAction, ToastClose };

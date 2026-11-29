import { XIcon } from "@phosphor-icons/react";
import {
  ToastRegion as ToastRegionPrimitive,
  Toast as ToastPrimitive,
  ToastTitle as ToastTitlePrimitive,
  ToastDescription as ToastDescriptionPrimitive,
  ToastAction as ToastActionPrimitive,
  ToastClose as ToastClosePrimitive,
} from "@ui-sdk/react/toast";
import { createToaster } from "@ui-sdk/react/toast";
import { cx } from "@/lib/cx";

function ToastRegion({ className, ...props }: React.ComponentProps<typeof ToastRegionPrimitive>) {
  return (
    <ToastRegionPrimitive
      className={cx(
        "m-4 h-(--toast-front-height) w-89 max-w-[calc(100vw-2rem)] data-expanded:h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*12px)]",
        className,
      )}
      {...props}
    />
  );
}

function Toast({ className, ...props }: React.ComponentProps<typeof ToastPrimitive>) {
  return (
    <ToastPrimitive
      className={cx(
        "absolute inset-x-0 bottom-0 z-[calc(100-var(--toast-index))] grid h-(--toast-height) grid-cols-[1fr_auto_auto] content-center items-center gap-x-3 gap-y-1 overflow-hidden rounded-lg p-4 border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none [--y:calc(var(--toast-index)*-12px)] [scale:calc(1-var(--toast-index)*0.05)] [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--toast-swipe-y,0px))] transition-[translate,scale,opacity,height] duration-400 select-none not-data-front:not-data-expanded:h-(--toast-front-height) data-expanded:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*12px))] data-expanded:[scale:1] data-ending-style:opacity-0 data-starting-style:opacity-0 data-starting-style:transition-none data-swiping:transition-none data-[side=top]:top-0 data-[side=top]:bottom-auto motion-reduce:transition-[opacity]",
        className,
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: React.ComponentProps<typeof ToastTitlePrimitive>) {
  return (
    <ToastTitlePrimitive className={cx("col-start-1 text-sm font-medium", className)} {...props} />
  );
}

function ToastDescription({
  className,
  ...props
}: React.ComponentProps<typeof ToastDescriptionPrimitive>) {
  return (
    <ToastDescriptionPrimitive
      className={cx("col-start-1 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function ToastAction({ className, ...props }: React.ComponentProps<typeof ToastActionPrimitive>) {
  return (
    <ToastActionPrimitive
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 col-start-2 row-span-2 row-start-1",
              className,
            )
      }
      {...props}
    />
  );
}

function ToastClose({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ToastClosePrimitive>) {
  return (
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
}

export { ToastRegion, Toast, ToastTitle, ToastDescription, ToastAction, ToastClose, createToaster };

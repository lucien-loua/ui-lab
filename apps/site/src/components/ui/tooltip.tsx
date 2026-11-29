import {
  Tooltip as TooltipPrimitive,
  TooltipTrigger as TooltipTriggerPrimitive,
  TooltipContent as TooltipContentPrimitive,
  TooltipArrow as TooltipArrowPrimitive,
  TooltipShortcut as TooltipShortcutPrimitive,
} from "@ui-sdk/react/tooltip";
import { cx } from "@/lib/cx";

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive>) {
  return <TooltipPrimitive {...props} />;
}
function TooltipTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TooltipTriggerPrimitive>) {
  return (
    <TooltipTriggerPrimitive
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,translate,scale] select-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  );
}

function TooltipContent({
  className,
  ...props
}: React.ComponentProps<typeof TooltipContentPrimitive>) {
  return (
    <TooltipContentPrimitive
      className={cx(
        "inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md border-0 inset-ring-0 bg-foreground px-3 py-1.5 text-xs text-background transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

function TooltipArrow({ className, ...props }: React.ComponentProps<typeof TooltipArrowPrimitive>) {
  return (
    <TooltipArrowPrimitive className={cx("size-2 rotate-45 bg-foreground", className)} {...props} />
  );
}

function TooltipShortcut({
  className,
  ...props
}: React.ComponentProps<typeof TooltipShortcutPrimitive>) {
  return <TooltipShortcutPrimitive className={cx("opacity-70", className)} {...props} />;
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipArrow, TooltipShortcut };

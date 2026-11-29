import {
  HoverCard as HoverCardPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardArrow as HoverCardArrowPrimitive,
} from "@ui-sdk/react/hover-card";
import { cx } from "@/lib/cx";

function HoverCardTrigger({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardTriggerPrimitive>) {
  return (
    <HoverCardTriggerPrimitive
      className={cx(
        "underline-offset-4 hover:underline outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function HoverCardContent({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardContentPrimitive>) {
  return (
    <HoverCardContentPrimitive
      className={cx(
        "origin-(--transform-origin) rounded-lg border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none w-64 p-2.5",
        className,
      )}
      {...props}
    />
  );
}

function HoverCardArrow({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardArrowPrimitive>) {
  return (
    <HoverCardArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
  );
}

function HoverCard(props: React.ComponentProps<typeof HoverCardPrimitive>) {
  return <HoverCardPrimitive {...props} />;
}

export { HoverCardTrigger, HoverCardContent, HoverCardArrow, HoverCard };

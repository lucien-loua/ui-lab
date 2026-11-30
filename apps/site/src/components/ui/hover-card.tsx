import {
  HoverCard as HoverCardPrimitive,
  HoverCardTrigger as HoverCardTriggerPrimitive,
  HoverCardContent as HoverCardContentPrimitive,
  HoverCardArrow as HoverCardArrowPrimitive,
} from "@ui-sdk/react/hover-card";
import { cx } from "@/lib/cx";

const HoverCardTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardTriggerPrimitive>) => (
  <HoverCardTriggerPrimitive
    className={cx(
      "underline-offset-4 hover:underline outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const HoverCardContent = ({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardContentPrimitive>) => (
  <HoverCardContentPrimitive
    className={cx(
      "origin-(--transform-origin) rounded-lg border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none w-64 p-2.5",
      className,
    )}
    {...props}
  />
);

const HoverCardArrow = ({
  className,
  ...props
}: React.ComponentProps<typeof HoverCardArrowPrimitive>) => (
  <HoverCardArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
);

// Left alone, an agent's `setOpen` opens a `disabled` card: vercel-labs/ui#1656.
const HoverCard = ({
  disabled,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive>) => (
  <HoverCardPrimitive
    disabled={disabled}
    onOpenChange={(open, details) => {
      if (disabled === true && open && details.source === "agent") {
        details.cancel();
        return;
      }
      onOpenChange?.(open, details);
    }}
    {...props}
  />
);

export { HoverCardTrigger, HoverCardContent, HoverCardArrow, HoverCard };

import { Rating as RatingPrimitive, RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating";
import { cx } from "@/lib/cx";

// Left alone, ui-sdk's setValue takes a score no star can show: a negative one, or one between two
// steps (vercel-labs/ui#1605). A person can't pick those, so an agent's change is canceled.
const reachable = (value: number, step: number) =>
  value >= 0 && Math.abs(value / step - Math.round(value / step)) < 1e-9;

const Rating = ({
  className,
  step = 1,
  onValueChange,
  ...props
}: React.ComponentProps<typeof RatingPrimitive>) => (
  <RatingPrimitive
    className={cx(
      "flex items-center gap-0.5 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    step={step}
    onValueChange={(value, details) => {
      if (details.source === "agent" && value !== null && !reachable(value, step)) {
        details.cancel();
        return;
      }
      onValueChange?.(value, details);
    }}
    {...props}
  />
);

const RatingItem = ({ className, ...props }: React.ComponentProps<typeof RatingItemPrimitive>) => (
  <RatingItemPrimitive
    className={cx(
      "rounded-sm text-muted-foreground data-filled:text-warning data-highlighted:text-warning data-partial:text-warning outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

export { Rating, RatingItem };

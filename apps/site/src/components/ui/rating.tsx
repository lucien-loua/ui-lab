import { Rating as RatingPrimitive, RatingItem as RatingItemPrimitive } from "@ui-sdk/react/rating";
import { cx } from "@/lib/cx";

function Rating({ className, ...props }: React.ComponentProps<typeof RatingPrimitive>) {
  return (
    <RatingPrimitive
      className={cx(
        "flex items-center gap-0.5 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function RatingItem({ className, ...props }: React.ComponentProps<typeof RatingItemPrimitive>) {
  return (
    <RatingItemPrimitive
      className={cx(
        "rounded-sm text-muted-foreground data-filled:text-warning data-highlighted:text-warning data-partial:text-warning outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export { Rating, RatingItem };

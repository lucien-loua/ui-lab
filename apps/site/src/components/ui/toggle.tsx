import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
  ToggleIcon as ToggleIconPrimitive,
} from "@ui-sdk/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cx } from "@/lib/cx";

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-1 rounded-lg text-sm font-medium transition-[color,background-color,border-color,box-shadow,opacity,translate,scale] outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-8 min-w-8 px-2.5",
        icon: "size-8",
      },
      variant: {
        default: "hover:bg-muted data-pressed:bg-muted",
        // No background once pressed: the icon or label has to show the state.
        ghost: "hover:bg-muted dark:hover:bg-muted/50",
      },
    },
  },
);

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive className={cx(toggleVariants({ size, variant }), className)} {...props} />
  );
}

function ToggleGroup({ className, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive>) {
  return (
    <ToggleGroupPrimitive
      className={cx(
        "flex w-fit items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ToggleIcon({ className, ...props }: React.ComponentProps<typeof ToggleIconPrimitive>) {
  return <ToggleIconPrimitive className={cx("", className)} {...props} />;
}

export { Toggle, ToggleGroup, ToggleIcon, toggleVariants };

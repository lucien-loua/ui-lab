import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
  ToggleIcon as ToggleIconPrimitive,
} from "@ui-sdk/react/toggle";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { useCallback, useRef } from "react";
import { cx } from "@/lib/cx";
import { useMergedRef } from "@/lib/use-merged-ref";

const toggleVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap select-none transition-[color,background-color,border-color,box-shadow,opacity,translate,scale] ease-out outline-none motion-reduce:transition-none active:not-data-disabled:translate-y-px focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-default data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
        default:
          "not-data-disabled:hover:bg-muted data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:not-data-disabled:hover:bg-primary/80 data-pressed:focus-visible:inset-ring-2 data-pressed:focus-visible:inset-ring-background",
        // No background once pressed: the icon or label has to show the state.
        ghost: "not-data-disabled:hover:bg-muted dark:not-data-disabled:hover:bg-muted/50",
      },
    },
  },
);

const Toggle = ({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive> & VariantProps<typeof toggleVariants>) => (
  <TogglePrimitive
    data-value={props.value}
    className={cx(toggleVariants({ size, variant }), className)}
    {...props}
  />
);

// ui-sdk lets an agent's `setValue` and `toggle` do what a person can't: press a value no toggle
// has, repeat one, empty a group that keeps one pressed (vercel-labs/ui#1553), or unpress a
// disabled toggle.
const canBePressed = (
  next: unknown[],
  toggles: HTMLElement[],
  keepsOne: boolean,
  multiple: boolean,
) => {
  const values = new Set<unknown>(toggles.map((toggle) => toggle.dataset.value));
  const pressed = toggles.filter((toggle) => toggle.getAttribute("aria-pressed") === "true");
  if (new Set(next).size !== next.length) {
    return false;
  }
  if (next.some((value) => !values.has(value))) {
    return false;
  }
  if (keepsOne && next.length === 0 && pressed.length > 0) {
    return false;
  }
  // With one choice, pressing another toggle releases a disabled one for a person too.
  if (!multiple && next.length > 0) {
    return true;
  }
  return pressed.every(
    (toggle) => !Object.hasOwn(toggle.dataset, "disabled") || next.includes(toggle.dataset.value),
  );
};

const ToggleGroup = ({
  className,
  ref,
  onValueChange,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive>) => {
  const group = useRef<HTMLDivElement | null>(null);
  const keep = useCallback((node: HTMLDivElement) => {
    group.current = node;
  }, []);
  const attach = useMergedRef(ref, keep);

  return (
    <ToggleGroupPrimitive
      ref={attach}
      className={cx(
        "flex w-fit items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      onValueChange={(value, details) => {
        const multiple = props.multiple === true;
        const toggles = [...(group.current?.querySelectorAll<HTMLElement>("[data-value]") ?? [])];
        if (
          details.source === "agent" &&
          !canBePressed(value, toggles, !multiple && props.deselectable === false, multiple)
        ) {
          details.cancel();
          return;
        }
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
};

const ToggleIcon = ({ className, ...props }: React.ComponentProps<typeof ToggleIconPrimitive>) => (
  <ToggleIconPrimitive
    className={cx("inline-flex rtl:data-mirror:-scale-x-100", className)}
    {...props}
  />
);

export { Toggle, ToggleGroup, ToggleIcon, toggleVariants };

import {
  Toggle as TogglePrimitive,
  ToggleGroup as ToggleGroupPrimitive,
  ToggleIcon as ToggleIconPrimitive,
} from "@ui-sdk/react/toggle";
import { cx } from "@/lib/cx";

function Toggle({ className, ...props }: React.ComponentProps<typeof TogglePrimitive>) {
  return (
    <TogglePrimitive
      className={cx(
        "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg px-2.5 text-sm font-medium transition-all hover:bg-muted data-pressed:bg-muted outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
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

export { Toggle, ToggleGroup, ToggleIcon };

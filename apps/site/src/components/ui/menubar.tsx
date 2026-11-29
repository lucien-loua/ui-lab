import { Menubar as MenubarPrimitive } from "@ui-sdk/react/menubar";
import { cx } from "@/lib/cx";

function Menubar({ className, ...props }: React.ComponentProps<typeof MenubarPrimitive>) {
  return (
    <MenubarPrimitive
      className={cx(
        "flex h-9 w-fit items-center gap-0.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background p-1 [&_[data-slot=menu-trigger]]:h-7 [&_[data-slot=menu-trigger]]:border-0 [&_[data-slot=menu-trigger]]:inset-ring-0 [&_[data-slot=menu-trigger]]:bg-transparent [&_[data-slot=menu-trigger][data-open]]:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

export { Menubar };

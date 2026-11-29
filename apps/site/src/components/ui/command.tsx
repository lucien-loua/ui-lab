import {
  CommandList as CommandListPrimitive,
  CommandItems as CommandItemsPrimitive,
  CommandPage as CommandPagePrimitive,
  Command as CommandPrimitive,
  CommandInput as CommandInputPrimitive,
  CommandItem as CommandItemPrimitive,
  CommandItemIcon as CommandItemIconPrimitive,
  CommandItemText as CommandItemTextPrimitive,
  CommandShortcut as CommandShortcutPrimitive,
  CommandGroup as CommandGroupPrimitive,
  CommandGroupLabel as CommandGroupLabelPrimitive,
  CommandSeparator as CommandSeparatorPrimitive,
  CommandEmpty as CommandEmptyPrimitive,
  CommandStatus as CommandStatusPrimitive,
} from "@ui-sdk/react/command";
import { cx } from "@/lib/cx";

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      className={cx(
        "flex w-full flex-col overflow-hidden rounded-xl p-1 border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none",
        className,
      )}
      {...props}
    />
  );
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandInputPrimitive>) {
  return (
    <CommandInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandItemPrimitive>) {
  return (
    <CommandItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 py-1.5",
        className,
      )}
      {...props}
    />
  );
}

function CommandItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemIconPrimitive>) {
  return <CommandItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />;
}

function CommandItemText({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemTextPrimitive>) {
  return <CommandItemTextPrimitive className={cx("truncate", className)} {...props} />;
}

function CommandShortcut({
  className,
  ...props
}: React.ComponentProps<typeof CommandShortcutPrimitive>) {
  return (
    <CommandShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function CommandGroup({ className, ...props }: React.ComponentProps<typeof CommandGroupPrimitive>) {
  return <CommandGroupPrimitive className={cx("", className)} {...props} />;
}

function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroupLabelPrimitive>) {
  return (
    <CommandGroupLabelPrimitive
      className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof CommandSeparatorPrimitive>) {
  return (
    <CommandSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
  );
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandEmptyPrimitive>) {
  return (
    <CommandEmptyPrimitive
      className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

function CommandStatus({
  className,
  ...props
}: React.ComponentProps<typeof CommandStatusPrimitive>) {
  return (
    <CommandStatusPrimitive
      className={cx(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

function CommandItems(props: React.ComponentProps<typeof CommandItemsPrimitive>) {
  return <CommandItemsPrimitive {...props} />;
}

function CommandPage(props: React.ComponentProps<typeof CommandPagePrimitive>) {
  return <CommandPagePrimitive {...props} />;
}

function CommandList({ className, ...props }: React.ComponentProps<typeof CommandListPrimitive>) {
  return (
    <CommandListPrimitive className={cx("max-h-72 overflow-y-auto pt-1", className)} {...props} />
  );
}

export {
  Command,
  CommandInput,
  CommandItem,
  CommandItemIcon,
  CommandItemText,
  CommandShortcut,
  CommandGroup,
  CommandGroupLabel,
  CommandSeparator,
  CommandEmpty,
  CommandStatus,
  CommandList,
  CommandItems,
  CommandPage,
};

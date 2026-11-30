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
import { isTextList } from "@/lib/text-list";

const Command = ({
  className,
  onPagesChange,
  ...props
}: React.ComponentProps<typeof CommandPrimitive>) => (
  <CommandPrimitive
    className={cx(
      "flex w-full flex-col overflow-hidden rounded-xl p-1 border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none",
      className,
    )}
    onPagesChange={(pages, details) => {
      if (details.source === "agent" && !isTextList(pages)) {
        details.cancel();
        return;
      }
      onPagesChange?.(pages, details);
    }}
    {...props}
  />
);

const CommandInput = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandInputPrimitive>) => (
  <CommandInputPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const CommandItem = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemPrimitive>) => (
  <CommandItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 py-1.5",
      className,
    )}
    {...props}
  />
);

const CommandItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemIconPrimitive>) => (
  <CommandItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const CommandItemText = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandItemTextPrimitive>) => (
  <CommandItemTextPrimitive className={cx("truncate", className)} {...props} />
);

const CommandShortcut = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandShortcutPrimitive>) => (
  <CommandShortcutPrimitive
    className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
    {...props}
  />
);

const CommandGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroupPrimitive>) => (
  <CommandGroupPrimitive className={cx("", className)} {...props} />
);

const CommandGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandGroupLabelPrimitive>) => (
  <CommandGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const CommandSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandSeparatorPrimitive>) => (
  <CommandSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
);

const CommandEmpty = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandEmptyPrimitive>) => (
  <CommandEmptyPrimitive
    className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const CommandStatus = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandStatusPrimitive>) => (
  <CommandStatusPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const CommandItems = (props: React.ComponentProps<typeof CommandItemsPrimitive>) => (
  <CommandItemsPrimitive {...props} />
);

const CommandPage = (props: React.ComponentProps<typeof CommandPagePrimitive>) => (
  <CommandPagePrimitive {...props} />
);

const CommandList = ({
  className,
  ...props
}: React.ComponentProps<typeof CommandListPrimitive>) => (
  <CommandListPrimitive className={cx("max-h-72 overflow-y-auto pt-1", className)} {...props} />
);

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

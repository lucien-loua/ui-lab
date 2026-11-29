import {
  Toolbar as ToolbarPrimitive,
  ToolbarButton as ToolbarButtonPrimitive,
  ToolbarLink as ToolbarLinkPrimitive,
  ToolbarGroup as ToolbarGroupPrimitive,
  ToolbarInput as ToolbarInputPrimitive,
  ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@ui-sdk/react/toolbar";
import { cx } from "@/lib/cx";

function Toolbar({ className, ...props }: React.ComponentProps<typeof ToolbarPrimitive>) {
  return (
    <ToolbarPrimitive
      className={cx(
        "flex w-fit items-center gap-1 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background p-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarButton({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarButtonPrimitive>) {
  return (
    <ToolbarButtonPrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-auto min-w-7 px-2 text-sm font-medium data-pressed:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarLink({ className, ...props }: React.ComponentProps<typeof ToolbarLinkPrimitive>) {
  return (
    <ToolbarLinkPrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-auto px-2 text-sm",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarGroup({ className, ...props }: React.ComponentProps<typeof ToolbarGroupPrimitive>) {
  return (
    <ToolbarGroupPrimitive className={cx("flex items-center gap-0.5", className)} {...props} />
  );
}

function ToolbarInput({ className, ...props }: React.ComponentProps<typeof ToolbarInputPrimitive>) {
  return (
    <ToolbarInputPrimitive
      className={cx(
        "min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 h-7 w-32",
        className,
      )}
      {...props}
    />
  );
}

function ToolbarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ToolbarSeparatorPrimitive>) {
  return (
    <ToolbarSeparatorPrimitive
      className={cx(
        "bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-5 data-[orientation=vertical]:w-px",
        className,
      )}
      {...props}
    />
  );
}

export { Toolbar, ToolbarButton, ToolbarLink, ToolbarGroup, ToolbarInput, ToolbarSeparator };

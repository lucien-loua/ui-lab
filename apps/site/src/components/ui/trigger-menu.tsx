import {
  TriggerMenuContent as TriggerMenuContentPrimitive,
  TriggerMenu as TriggerMenuPrimitive,
  TriggerMenuItems as TriggerMenuItemsPrimitive,
  TriggerMenuInput as TriggerMenuInputPrimitive,
  TriggerMenuList as TriggerMenuListPrimitive,
  TriggerMenuItem as TriggerMenuItemPrimitive,
  TriggerMenuItemIcon as TriggerMenuItemIconPrimitive,
  TriggerMenuHint as TriggerMenuHintPrimitive,
  TriggerMenuGroup as TriggerMenuGroupPrimitive,
  TriggerMenuGroupLabel as TriggerMenuGroupLabelPrimitive,
  TriggerMenuSeparator as TriggerMenuSeparatorPrimitive,
  TriggerMenuEmpty as TriggerMenuEmptyPrimitive,
  TriggerMenuStatus as TriggerMenuStatusPrimitive,
} from "@ui-sdk/react/trigger-menu";
import { cx } from "@/lib/cx";

function TriggerMenuInput({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuInputPrimitive>) {
  return (
    <TriggerMenuInputPrimitive
      className={cx(
        "w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 h-auto min-h-16 py-2",
        className,
      )}
      {...props}
    />
  );
}

function TriggerMenuList({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuListPrimitive>) {
  return <TriggerMenuListPrimitive className={cx("flex flex-col", className)} {...props} />;
}

function TriggerMenuItem({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemPrimitive>) {
  return (
    <TriggerMenuItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TriggerMenuItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuItemIconPrimitive>) {
  return (
    <TriggerMenuItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
  );
}

function TriggerMenuHint({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuHintPrimitive>) {
  return (
    <TriggerMenuHintPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function TriggerMenuGroup({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupPrimitive>) {
  return <TriggerMenuGroupPrimitive className={cx("", className)} {...props} />;
}

function TriggerMenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuGroupLabelPrimitive>) {
  return (
    <TriggerMenuGroupLabelPrimitive
      className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function TriggerMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuSeparatorPrimitive>) {
  return (
    <TriggerMenuSeparatorPrimitive
      className={cx("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

function TriggerMenuEmpty({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuEmptyPrimitive>) {
  return (
    <TriggerMenuEmptyPrimitive
      className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

function TriggerMenuStatus({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuStatusPrimitive>) {
  return (
    <TriggerMenuStatusPrimitive
      className={cx(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

const TriggerMenu = ((props: React.ComponentProps<typeof TriggerMenuPrimitive>) => (
  <TriggerMenuPrimitive {...props} />
)) as typeof TriggerMenuPrimitive;

function TriggerMenuItems(props: React.ComponentProps<typeof TriggerMenuItemsPrimitive>) {
  return <TriggerMenuItemsPrimitive {...props} />;
}

function TriggerMenuContent({
  className,
  ...props
}: React.ComponentProps<typeof TriggerMenuContentPrimitive>) {
  return (
    <TriggerMenuContentPrimitive
      className={cx(
        "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none before:pointer-events-none before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:backdrop-blur-2xl before:backdrop-saturate-150 transition-[opacity,scale] duration-150 data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none max-h-(--available-height) min-w-32 overflow-y-auto p-1",
        className,
      )}
      {...props}
    />
  );
}

export {
  TriggerMenuInput,
  TriggerMenuList,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuHint,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuSeparator,
  TriggerMenuEmpty,
  TriggerMenuStatus,
  TriggerMenuContent,
  TriggerMenu,
  TriggerMenuItems,
};

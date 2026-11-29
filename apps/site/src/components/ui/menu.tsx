import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react";
import {
  MenuContent as MenuContentPrimitive,
  Menu as MenuPrimitive,
  MenuItems as MenuItemsPrimitive,
  MenuSub as MenuSubPrimitive,
  MenuTrigger as MenuTriggerPrimitive,
  MenuContextTrigger as MenuContextTriggerPrimitive,
  MenuSubContent as MenuSubContentPrimitive,
  MenuItem as MenuItemPrimitive,
  MenuCheckboxItem as MenuCheckboxItemPrimitive,
  MenuRadioGroup as MenuRadioGroupPrimitive,
  MenuRadioItem as MenuRadioItemPrimitive,
  MenuItemIndicator as MenuItemIndicatorPrimitive,
  MenuItemIcon as MenuItemIconPrimitive,
  MenuSubTrigger as MenuSubTriggerPrimitive,
  MenuShortcut as MenuShortcutPrimitive,
  MenuGroup as MenuGroupPrimitive,
  MenuGroupLabel as MenuGroupLabelPrimitive,
  MenuSeparator as MenuSeparatorPrimitive,
} from "@ui-sdk/react/menu";
import { cx } from "@/lib/cx";
import { createTriggerGuard } from "@/lib/trigger-guard";

const triggerGuard = createTriggerGuard();
const subGuard = createTriggerGuard();

function MenuTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof MenuTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, props.controller !== undefined);

  return (
    <MenuTriggerPrimitive
      ref={attach}
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none not-data-disabled:hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:cursor-default data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  );
}

function MenuContextTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof MenuContextTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, props.controller !== undefined);

  return (
    <MenuContextTriggerPrimitive
      ref={attach}
      className={cx(
        "flex min-h-32 items-center justify-center rounded-lg border border-dashed text-sm select-none outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function MenuSubContent({
  className,
  ...props
}: React.ComponentProps<typeof MenuSubContentPrimitive>) {
  return (
    <MenuSubContentPrimitive
      className={cx(
        "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-32 overflow-y-auto overscroll-contain scrollbar-none p-1 transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100 data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100 data-[presentation=sheet]:p-0 data-[presentation=sheet]:ring-0 data-[presentation=sheet]:shadow-none",
        className,
      )}
      {...props}
    />
  );
}

function MenuItem({ className, ...props }: React.ComponentProps<typeof MenuItemPrimitive>) {
  return (
    <MenuItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-destructive:text-red-200 data-destructive:data-highlighted:bg-destructive/25 data-destructive:data-highlighted:text-red-100 data-pending:cursor-progress data-pending:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

function MenuCheckboxItem({
  className,
  ...props
}: React.ComponentProps<typeof MenuCheckboxItemPrimitive>) {
  return (
    <MenuCheckboxItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function MenuRadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioGroupPrimitive>) {
  return <MenuRadioGroupPrimitive className={cx("", className)} {...props} />;
}

function MenuRadioItem({
  className,
  ...props
}: React.ComponentProps<typeof MenuRadioItemPrimitive>) {
  return (
    <MenuRadioItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function MenuItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuItemIndicatorPrimitive>) {
  return (
    <MenuItemIndicatorPrimitive
      className={cx("absolute end-2 flex size-4 items-center justify-center", className)}
      {...props}
    >
      {children ?? <CheckIcon aria-hidden />}
    </MenuItemIndicatorPrimitive>
  );
}

function MenuItemIcon({ className, ...props }: React.ComponentProps<typeof MenuItemIconPrimitive>) {
  return <MenuItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />;
}

function MenuSubTrigger({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof MenuSubTriggerPrimitive>) {
  const attach = subGuard.useTrigger(ref, false);

  return (
    <MenuSubTriggerPrimitive
      ref={attach}
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-open:bg-foreground/10",
        className,
      )}
      {...props}
    >
      {typeof children === "function" ? (
        children
      ) : (
        <>
          {children}
          <CaretRightIcon aria-hidden className="ms-auto rtl:rotate-180" />
        </>
      )}
    </MenuSubTriggerPrimitive>
  );
}

function MenuShortcut({ className, ...props }: React.ComponentProps<typeof MenuShortcutPrimitive>) {
  return (
    <MenuShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function MenuGroup({ className, ...props }: React.ComponentProps<typeof MenuGroupPrimitive>) {
  return <MenuGroupPrimitive className={cx("", className)} {...props} />;
}

function MenuGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof MenuGroupLabelPrimitive>) {
  return (
    <MenuGroupLabelPrimitive
      className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function MenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof MenuSeparatorPrimitive>) {
  return (
    <MenuSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
  );
}

function Menu({ onOpenChange, ...props }: React.ComponentProps<typeof MenuPrimitive>) {
  const { triggers, guard } = triggerGuard.useGuard();

  return (
    <triggerGuard.Triggers value={triggers}>
      <MenuPrimitive presentation="auto" onOpenChange={guard(onOpenChange)} {...props} />
    </triggerGuard.Triggers>
  );
}

function MenuItems(props: React.ComponentProps<typeof MenuItemsPrimitive>) {
  return <MenuItemsPrimitive {...props} />;
}

function MenuSub({ onOpenChange, ...props }: React.ComponentProps<typeof MenuSubPrimitive>) {
  const { triggers, guard } = subGuard.useGuard();

  return (
    <subGuard.Triggers value={triggers}>
      <MenuSubPrimitive onOpenChange={guard(onOpenChange)} {...props} />
    </subGuard.Triggers>
  );
}

function MenuContent({ className, ...props }: React.ComponentProps<typeof MenuContentPrimitive>) {
  return (
    <MenuContentPrimitive
      className={cx(
        "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-32 overflow-y-auto overscroll-contain scrollbar-none p-1 transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100 data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

export {
  MenuTrigger,
  MenuContextTrigger,
  MenuSubContent,
  MenuItem,
  MenuCheckboxItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuItemIndicator,
  MenuItemIcon,
  MenuSubTrigger,
  MenuShortcut,
  MenuGroup,
  MenuGroupLabel,
  MenuSeparator,
  MenuContent,
  Menu,
  MenuItems,
  MenuSub,
};

import {
  Drawer as DrawerPrimitive,
  DrawerTrigger as DrawerTriggerPrimitive,
  DrawerBackdrop as DrawerBackdropPrimitive,
  DrawerContent as DrawerContentPrimitive,
  DrawerHandle as DrawerHandlePrimitive,
  DrawerOutlet as DrawerOutletPrimitive,
  DrawerTitle as DrawerTitlePrimitive,
  DrawerDescription as DrawerDescriptionPrimitive,
  DrawerClose as DrawerClosePrimitive,
  DrawerShortcut as DrawerShortcutPrimitive,
} from "@ui-sdk/react/drawer";
import { cx } from "@/lib/cx";
import { createTriggerGuard } from "@/lib/trigger-guard";

const triggerGuard = createTriggerGuard();

function DrawerTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DrawerTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, props.controller !== undefined);

  return (
    <DrawerTriggerPrimitive
      ref={attach}
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  );
}

function DrawerBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DrawerBackdropPrimitive>) {
  return (
    <DrawerBackdropPrimitive className={cx("fixed inset-0 bg-black/30", className)} {...props} />
  );
}

function DrawerContent({
  className,
  ...props
}: React.ComponentProps<typeof DrawerContentPrimitive>) {
  return (
    <DrawerContentPrimitive
      className={cx(
        "relative flex flex-col gap-4 overflow-y-auto p-4 border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none data-[side=bottom]:max-h-[85dvh] data-[side=bottom]:w-full data-[side=bottom]:max-w-lg data-[side=bottom]:mx-auto data-[side=bottom]:rounded-t-xl data-[side=top]:max-h-[85dvh] data-[side=top]:w-full data-[side=top]:max-w-lg data-[side=top]:mx-auto data-[side=top]:rounded-b-xl data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:max-w-sm data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:max-w-sm",
        className,
      )}
      {...props}
    />
  );
}

function DrawerHandle({ className, ...props }: React.ComponentProps<typeof DrawerHandlePrimitive>) {
  return (
    <DrawerHandlePrimitive
      className={cx(
        "mx-auto flex h-6 w-24 shrink-0 cursor-grab items-center justify-center rounded-none border border-transparent inset-ring inset-ring-transparent bg-clip-padding outline-none before:block before:h-1 before:w-full before:bg-foreground/50 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 in-data-[side=top]:order-last in-data-[side=left]:absolute in-data-[side=left]:inset-y-0 in-data-[side=left]:right-0.5 in-data-[side=left]:my-auto in-data-[side=left]:h-24 in-data-[side=left]:w-6 in-data-[side=left]:before:h-full in-data-[side=left]:before:w-1 in-data-[side=right]:absolute in-data-[side=right]:inset-y-0 in-data-[side=right]:left-0.5 in-data-[side=right]:my-auto in-data-[side=right]:h-24 in-data-[side=right]:w-6 in-data-[side=right]:before:h-full in-data-[side=right]:before:w-1",
        className,
      )}
      {...props}
    />
  );
}

function DrawerOutlet({ className, ...props }: React.ComponentProps<typeof DrawerOutletPrimitive>) {
  return <DrawerOutletPrimitive className={cx("", className)} {...props} />;
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerTitlePrimitive>) {
  return (
    <DrawerTitlePrimitive
      className={cx("font-heading text-base leading-none font-medium", className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerDescriptionPrimitive>) {
  return (
    <DrawerDescriptionPrimitive
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function DrawerClose({ className, ...props }: React.ComponentProps<typeof DrawerClosePrimitive>) {
  return (
    <DrawerClosePrimitive
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    />
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="drawer-header" className={cx("flex flex-col gap-2", className)} {...props} />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cx("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function DrawerShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DrawerShortcutPrimitive>) {
  return (
    <DrawerShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function Drawer({ onOpenChange, ...props }: React.ComponentProps<typeof DrawerPrimitive>) {
  const { triggers, guard } = triggerGuard.useGuard();

  return (
    <triggerGuard.Triggers value={triggers}>
      <DrawerPrimitive onOpenChange={guard(onOpenChange)} {...props} />
    </triggerGuard.Triggers>
  );
}

export {
  DrawerTrigger,
  DrawerBackdrop,
  DrawerContent,
  DrawerHandle,
  DrawerOutlet,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
  DrawerShortcut,
  Drawer,
};

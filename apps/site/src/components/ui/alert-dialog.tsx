import {
  AlertDialog as AlertDialogPrimitive,
  AlertDialogTrigger as AlertDialogTriggerPrimitive,
  AlertDialogBackdrop as AlertDialogBackdropPrimitive,
  AlertDialogContent as AlertDialogContentPrimitive,
  AlertDialogTitle as AlertDialogTitlePrimitive,
  AlertDialogDescription as AlertDialogDescriptionPrimitive,
  AlertDialogClose as AlertDialogClosePrimitive,
  AlertDialogShortcut as AlertDialogShortcutPrimitive,
} from "@ui-sdk/react/alert-dialog";
import { cx } from "@/lib/cx";
import { createTriggerGuard } from "@/lib/trigger-guard";

const triggerGuard = createTriggerGuard();

function AlertDialogTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof AlertDialogTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, props.controller !== undefined);

  return (
    <AlertDialogTriggerPrimitive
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

function AlertDialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogBackdropPrimitive>) {
  return (
    <AlertDialogBackdropPrimitive
      className={cx(
        "fixed inset-0 bg-black/10 transition-opacity duration-150 ease-out motion-reduce:transition-none supports-backdrop-filter:backdrop-blur-xs data-starting-style:opacity-0 data-ending-style:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogContent({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogContentPrimitive>) {
  return (
    <AlertDialogContentPrimitive
      className={cx(
        "fixed inset-0 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-xl p-4 sm:max-w-sm border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

function AlertDialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cx("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function AlertDialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cx("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function AlertDialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogTitlePrimitive>) {
  return (
    <AlertDialogTitlePrimitive
      className={cx("font-heading text-base leading-none font-medium", className)}
      {...props}
    />
  );
}

function AlertDialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogDescriptionPrimitive>) {
  return (
    <AlertDialogDescriptionPrimitive
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertDialogClose({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogClosePrimitive>) {
  return (
    <AlertDialogClosePrimitive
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

function AlertDialogShortcut({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogShortcutPrimitive>) {
  return (
    <AlertDialogShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function AlertDialog({
  onOpenChange,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive>) {
  const { triggers, guard } = triggerGuard.useGuard();

  return (
    <triggerGuard.Triggers value={triggers}>
      <AlertDialogPrimitive onOpenChange={guard(onOpenChange)} {...props} />
    </triggerGuard.Triggers>
  );
}

export {
  AlertDialogTrigger,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogClose,
  AlertDialogShortcut,
  AlertDialog,
};

import {
  Dialog as DialogPrimitive,
  DialogTrigger as DialogTriggerPrimitive,
  DialogBackdrop as DialogBackdropPrimitive,
  DialogContent as DialogContentPrimitive,
  DialogTitle as DialogTitlePrimitive,
  DialogDescription as DialogDescriptionPrimitive,
  DialogClose as DialogClosePrimitive,
  DialogShortcut as DialogShortcutPrimitive,
} from "@ui-sdk/react/dialog";
import { cx } from "@/lib/cx";
import { createTriggerGuard } from "@/lib/trigger-guard";

const triggerGuard = createTriggerGuard();

function DialogTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof DialogTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, props.controller !== undefined);

  return (
    <DialogTriggerPrimitive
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

function DialogBackdrop({
  className,
  ...props
}: React.ComponentProps<typeof DialogBackdropPrimitive>) {
  return (
    <DialogBackdropPrimitive
      className={cx(
        "fixed inset-0 bg-black/10 transition-opacity duration-150 ease-out motion-reduce:transition-none supports-backdrop-filter:backdrop-blur-xs data-starting-style:opacity-0 data-ending-style:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  ...props
}: React.ComponentProps<typeof DialogContentPrimitive>) {
  return (
    <DialogContentPrimitive
      className={cx(
        "fixed inset-0 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-xl p-4 sm:max-w-sm border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none data-[presentation=sheet]:inset-auto data-[presentation=sheet]:inset-x-0 data-[presentation=sheet]:my-0 data-[presentation=sheet]:max-h-(--available-height) data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:sm:max-w-lg data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:pb-[max(1rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100 data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cx("flex flex-col gap-2", className)} {...props} />
  );
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cx("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogTitlePrimitive>) {
  return (
    <DialogTitlePrimitive
      className={cx("font-heading text-base leading-none font-medium", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogDescriptionPrimitive>) {
  return (
    <DialogDescriptionPrimitive
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function DialogClose({ className, ...props }: React.ComponentProps<typeof DialogClosePrimitive>) {
  return (
    <DialogClosePrimitive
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

function DialogShortcut({
  className,
  ...props
}: React.ComponentProps<typeof DialogShortcutPrimitive>) {
  return (
    <DialogShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

function Dialog({ onOpenChange, ...props }: React.ComponentProps<typeof DialogPrimitive>) {
  const { triggers, guard } = triggerGuard.useGuard();

  return (
    <triggerGuard.Triggers value={triggers}>
      <DialogPrimitive
        // "auto" throws where `matchMedia` is missing, as in jsdom: vercel-labs/ui#1541.
        presentation={typeof matchMedia === "function" ? "auto" : undefined}
        onOpenChange={guard(onOpenChange)}
        {...props}
      />
    </triggerGuard.Triggers>
  );
}

export {
  DialogTrigger,
  DialogBackdrop,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose,
  DialogShortcut,
  Dialog,
};

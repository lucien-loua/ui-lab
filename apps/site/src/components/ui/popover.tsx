import {
  Popover as PopoverPrimitive,
  PopoverTrigger as PopoverTriggerPrimitive,
  PopoverContent as PopoverContentPrimitive,
  PopoverArrow as PopoverArrowPrimitive,
  PopoverTitle as PopoverTitlePrimitive,
  PopoverDescription as PopoverDescriptionPrimitive,
  PopoverClose as PopoverClosePrimitive,
  PopoverShortcut as PopoverShortcutPrimitive,
} from "@ui-sdk/react/popover";
import { createContext, useContext, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cx } from "@/lib/cx";

const Triggers = createContext<Set<HTMLElement> | null>(null);

const isOff = (trigger: HTMLElement) =>
  trigger.matches(':disabled, [aria-disabled="true"], [data-disabled]');

function PopoverTrigger({
  className,
  ref,
  ...props
}: React.ComponentProps<typeof PopoverTriggerPrimitive>) {
  const triggers = useContext(Triggers);
  const own = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => own.current as HTMLButtonElement);
  useEffect(() => {
    const trigger = own.current;
    if (!trigger) return;
    triggers?.add(trigger);
    return () => void triggers?.delete(trigger);
  }, [triggers]);

  return (
    <PopoverTriggerPrimitive
      ref={own}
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

function PopoverContent({
  className,
  ...props
}: React.ComponentProps<typeof PopoverContentPrimitive>) {
  return (
    <PopoverContentPrimitive
      className={cx(
        "origin-(--transform-origin) rounded-lg border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none flex w-72 max-w-(--available-width) max-h-(--available-height) flex-col gap-2.5 overflow-y-auto overscroll-contain p-2.5 transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:rounded-b-none data-[presentation=sheet]:p-4 data-[presentation=sheet]:pb-[max(1rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:opacity-100 data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function PopoverArrow({ className, ...props }: React.ComponentProps<typeof PopoverArrowPrimitive>) {
  return (
    <PopoverArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
  );
}

function PopoverTitle({ className, ...props }: React.ComponentProps<typeof PopoverTitlePrimitive>) {
  return (
    <PopoverTitlePrimitive
      className={cx("font-heading text-sm font-medium", className)}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: React.ComponentProps<typeof PopoverDescriptionPrimitive>) {
  return (
    <PopoverDescriptionPrimitive
      className={cx("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

function PopoverClose({ className, ...props }: React.ComponentProps<typeof PopoverClosePrimitive>) {
  return (
    <PopoverClosePrimitive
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

function PopoverShortcut({
  className,
  ...props
}: React.ComponentProps<typeof PopoverShortcutPrimitive>) {
  return (
    <PopoverShortcutPrimitive
      className={cx("ms-auto ps-4 text-xs tracking-widest text-muted-foreground", className)}
      {...props}
    />
  );
}

// ui-sdk lets an agent's `setOpen` open a popover whose trigger is disabled, then use what's in it.
function Popover({ onOpenChange, ...props }: React.ComponentProps<typeof PopoverPrimitive>) {
  const [triggers] = useState(() => new Set<HTMLElement>());

  return (
    <Triggers value={triggers}>
      <PopoverPrimitive
        // `auto` throws where there is no matchMedia, like jsdom: vercel-labs/ui#1541.
        presentation={typeof matchMedia === "function" ? "auto" : undefined}
        onOpenChange={(open, details) => {
          const locked = triggers.size > 0 && [...triggers].every(isOff);
          if (details.source === "agent" && open && locked) {
            details.cancel();
            return;
          }
          onOpenChange?.(open, details);
        }}
        {...props}
      />
    </Triggers>
  );
}

export {
  PopoverTrigger,
  PopoverContent,
  PopoverArrow,
  PopoverTitle,
  PopoverDescription,
  PopoverClose,
  PopoverShortcut,
  Popover,
};

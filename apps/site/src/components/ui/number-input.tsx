import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import {
  NumberInput as NumberInputPrimitive,
  NumberInputGroup as NumberInputGroupPrimitive,
  NumberInputControl as NumberInputControlPrimitive,
  NumberInputDecrement as NumberInputDecrementPrimitive,
  NumberInputIncrement as NumberInputIncrementPrimitive,
  NumberInputScrubArea as NumberInputScrubAreaPrimitive,
  NumberInputScrubAreaCursor as NumberInputScrubAreaCursorPrimitive,
} from "@ui-sdk/react/number-input";
import { cx } from "@/lib/cx";

function NumberInput({ className, ...props }: React.ComponentProps<typeof NumberInputPrimitive>) {
  return (
    <NumberInputPrimitive className={cx("flex w-full flex-col gap-2", className)} {...props} />
  );
}

function NumberInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputGroupPrimitive>) {
  return (
    <NumberInputGroupPrimitive className={cx("flex items-center gap-1", className)} {...props} />
  );
}

function NumberInputControl({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputControlPrimitive>) {
  return (
    <NumberInputControlPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-base transition-colors placeholder:text-muted-foreground md:text-sm dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 text-center tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function NumberInputDecrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputDecrementPrimitive>) {
  return (
    <NumberInputDecrementPrimitive
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-all select-none hover:bg-muted aria-expanded:bg-muted dark:border-input dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
        className,
      )}
      {...props}
    >
      {children ?? <MinusIcon aria-hidden />}
    </NumberInputDecrementPrimitive>
  );
}

function NumberInputIncrement({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NumberInputIncrementPrimitive>) {
  return (
    <NumberInputIncrementPrimitive
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium transition-all select-none hover:bg-muted aria-expanded:bg-muted dark:border-input dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
        className,
      )}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden />}
    </NumberInputIncrementPrimitive>
  );
}

function NumberInputScrubArea({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputScrubAreaPrimitive>) {
  return (
    <NumberInputScrubAreaPrimitive
      className={cx("cursor-ew-resize text-sm font-medium select-none", className)}
      {...props}
    />
  );
}

function NumberInputScrubAreaCursor({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputScrubAreaCursorPrimitive>) {
  return <NumberInputScrubAreaCursorPrimitive className={cx("", className)} {...props} />;
}

export {
  NumberInput,
  NumberInputGroup,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputIncrement,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
};

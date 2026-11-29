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

// One field: the group draws the border and focus ring, with the step buttons inside.
function NumberInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputGroupPrimitive>) {
  return (
    <NumberInputGroupPrimitive
      className={cx(
        "flex h-8 w-full items-center gap-0.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-0.5 transition-colors has-[input:focus-visible]:inset-ring-foreground/50 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 has-[input[aria-invalid=true]]:inset-ring-destructive has-[input:disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function NumberInputControl({
  className,
  ...props
}: React.ComponentProps<typeof NumberInputControlPrimitive>) {
  return (
    <NumberInputControlPrimitive
      className={cx(
        "h-full w-full min-w-0 flex-1 border-0 inset-ring-0 bg-transparent px-1 text-center text-base tabular-nums outline-none placeholder:text-foreground/60 md:text-sm",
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
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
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
        "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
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

import {
  DatePicker as DatePickerPrimitive,
  DatePickerInput as DatePickerInputPrimitive,
  DatePickerTrigger as DatePickerTriggerPrimitive,
  DatePickerClear as DatePickerClearPrimitive,
  DatePickerHint as DatePickerHintPrimitive,
  DatePickerContent as DatePickerContentPrimitive,
  DatePickerPreset as DatePickerPresetPrimitive,
} from "@ui-sdk/react/date-picker";
import { cx } from "@/lib/cx";

const DatePickerInput = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerInputPrimitive>) => (
  <DatePickerInputPrimitive
    className={cx(
      "h-8 min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 flex items-center focus-within:inset-ring-foreground/50 focus-within:ring-3 focus-within:ring-ring/50 w-auto in-data-[slot=input-group]:h-full in-data-[slot=input-group]:w-[11ch] in-data-[slot=input-group]:flex-[1_1_11ch] in-data-[slot=input-group]:border-0 in-data-[slot=input-group]:inset-ring-0 in-data-[slot=input-group]:bg-transparent in-data-[slot=input-group]:px-0 in-data-[slot=input-group]:text-foreground in-data-[slot=input-group]:ring-0 in-data-[slot=input-group]:dark:bg-transparent in-data-[slot=input-group]:focus-visible:ring-0 in-data-[slot=input-group]:focus-within:inset-ring-0 in-data-[slot=input-group]:focus-within:ring-0 in-data-[slot=input-group]:aria-invalid:inset-ring-0 in-data-[slot=input-group]:aria-invalid:ring-0 in-data-[slot=input-group]:data-invalid:inset-ring-0 in-data-[slot=input-group]:data-disabled:opacity-100 in-data-[slot=input-group]:disabled:opacity-100",
      className,
    )}
    {...props}
  />
);

const DatePickerTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerTriggerPrimitive>) => (
  <DatePickerTriggerPrimitive
    className={
      props.render
        ? className
        : cx(
            "-me-1.75 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
            className,
          )
    }
    {...props}
  />
);

const DatePickerClear = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerClearPrimitive>) => (
  <DatePickerClearPrimitive
    className={cx(
      "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
      className,
    )}
    {...props}
  />
);

const DatePickerHint = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerHintPrimitive>) => (
  <DatePickerHintPrimitive className={cx("text-sm text-muted-foreground", className)} {...props} />
);

const DatePickerContent = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerContentPrimitive>) => (
  <DatePickerContentPrimitive
    className={cx(
      "origin-(--transform-origin) min-w-(--anchor-width) rounded-lg border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none p-2",
      className,
    )}
    {...props}
  />
);

const DatePickerPreset = ({
  className,
  ...props
}: React.ComponentProps<typeof DatePickerPresetPrimitive>) => (
  <DatePickerPresetPrimitive
    className={cx(
      "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const DatePicker = (props: React.ComponentProps<typeof DatePickerPrimitive>) => (
  <DatePickerPrimitive {...props} />
);

export {
  DatePickerInput,
  DatePickerTrigger,
  DatePickerClear,
  DatePickerHint,
  DatePickerContent,
  DatePickerPreset,
  DatePicker,
};

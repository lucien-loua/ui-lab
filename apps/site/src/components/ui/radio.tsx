import {
  RadioGroup as RadioGroupPrimitive,
  Radio as RadioPrimitive,
  RadioIndicator as RadioIndicatorPrimitive,
} from "@ui-sdk/react/radio";
import { cx } from "@/lib/cx";

function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return <RadioGroupPrimitive className={cx("grid gap-2", className)} {...props} />;
}

function Radio({ className, ...props }: React.ComponentProps<typeof RadioPrimitive>) {
  return (
    <RadioPrimitive
      className={cx(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-transparent inset-ring bg-clip-padding inset-ring-foreground/30 data-checked:inset-ring-primary data-checked:bg-primary dark:bg-input/30 dark:data-checked:bg-primary outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function RadioIndicator({
  className,
  ...props
}: React.ComponentProps<typeof RadioIndicatorPrimitive>) {
  return (
    <RadioIndicatorPrimitive
      className={cx("size-2 rounded-full bg-primary-foreground", className)}
      {...props}
    />
  );
}

export { RadioGroup, Radio, RadioIndicator };

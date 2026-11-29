import {
  RadioGroup as RadioGroupPrimitive,
  Radio as RadioPrimitive,
  RadioIndicator as RadioIndicatorPrimitive,
} from "@ui-sdk/react/radio";
import { cx } from "@/lib/cx";

// ui-sdk lets `setValue`, which agents call, store a list (vercel-labs/ui#1547), ""
// (vercel-labs/ui#1554) or null: the step succeeds and nothing is checked, which a person can't do.
function RadioGroup({
  className,
  onValueChange,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return (
    <RadioGroupPrimitive
      className={cx("grid gap-2", className)}
      onValueChange={(value, details) => {
        const emptied = Array.isArray(value) || value === null || value === "";
        if (details.source === "agent" && emptied) {
          details.cancel();
          return;
        }
        onValueChange?.(value, details);
      }}
      {...props}
    />
  );
}

function Radio({ className, ...props }: React.ComponentProps<typeof RadioPrimitive>) {
  return (
    <RadioPrimitive
      className={cx(
        "relative inline-flex size-4 shrink-0 after:absolute after:-inset-1 items-center justify-center rounded-full border border-transparent inset-ring bg-clip-padding inset-ring-foreground/45 data-checked:inset-ring-primary data-checked:bg-primary dark:bg-input/30 dark:data-checked:bg-primary outline-none focus-visible:inset-ring-foreground data-checked:focus-visible:inset-ring-background focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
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
      className={cx(
        "size-2 rounded-full bg-primary-foreground transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-50 data-starting-style:opacity-0 data-ending-style:scale-50 data-ending-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { RadioGroup, Radio, RadioIndicator };

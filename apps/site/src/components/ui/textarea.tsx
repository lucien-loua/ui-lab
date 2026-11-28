import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import { cx } from "@/lib/cx";

function Textarea({ className, ...props }: React.ComponentProps<typeof TextareaPrimitive>) {
  return (
    <TextareaPrimitive
      className={cx(
        "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-base transition-colors placeholder:text-muted-foreground md:text-sm dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 field-sizing-content h-auto min-h-16 py-2",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };

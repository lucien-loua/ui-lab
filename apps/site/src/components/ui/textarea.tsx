import { Textarea as TextareaPrimitive } from "@ui-sdk/react/textarea";
import { cva, type VariantProps } from "class-variance-authority";
import { cx } from "@/lib/cx";

const textareaVariants = cva(
  "w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-base transition-colors placeholder:text-muted-foreground md:text-sm dark:bg-input/30 outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:border-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "field-sizing-content h-auto min-h-16 py-2",
        // Fills a flex column, like a code editor in a panel.
        editor:
          "field-sizing-fixed min-h-0 flex-1 resize-none rounded-none border-0 p-3 font-mono text-xs focus-visible:ring-inset md:text-xs dark:bg-transparent",
      },
    },
  },
);

function Textarea({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof TextareaPrimitive> & VariantProps<typeof textareaVariants>) {
  return <TextareaPrimitive className={cx(textareaVariants({ variant }), className)} {...props} />;
}

export { Textarea, textareaVariants };

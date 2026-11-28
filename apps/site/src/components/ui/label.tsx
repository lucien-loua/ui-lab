import { Label as LabelPrimitive } from "@ui-sdk/react/label";
import { cx } from "@/lib/cx";

function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive>) {
  return (
    <LabelPrimitive
      className={cx(
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };

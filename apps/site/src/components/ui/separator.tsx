import { Separator as SeparatorPrimitive } from "@ui-sdk/react/separator";
import { cx } from "@/lib/cx";

function Separator({ className, ...props }: React.ComponentProps<typeof SeparatorPrimitive>) {
  return (
    <SeparatorPrimitive
      className={cx(
        "shrink-0 border-0 inset-ring-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}

export { Separator };

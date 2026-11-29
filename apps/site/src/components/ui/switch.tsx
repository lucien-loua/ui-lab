import {
  Switch as SwitchPrimitive,
  SwitchThumb as SwitchThumbPrimitive,
} from "@ui-sdk/react/switch";
import { cx } from "@/lib/cx";

function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive>) {
  return (
    <SwitchPrimitive
      className={cx(
        "peer group/switch relative inline-flex h-[18.4px] w-8 shrink-0 items-center rounded-none border border-transparent transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 outline-none bg-clip-padding inset-ring inset-ring-transparent focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function SwitchThumb({ className, ...props }: React.ComponentProps<typeof SwitchThumbPrimitive>) {
  return (
    <SwitchThumbPrimitive
      className={cx(
        "pointer-events-none block size-4 rounded-none bg-background transition-transform duration-150 ease-out motion-reduce:transition-none data-checked:translate-x-[calc(100%-2px)] data-unchecked:translate-x-0 rtl:data-checked:-translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground dark:data-unchecked:bg-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Switch, SwitchThumb };

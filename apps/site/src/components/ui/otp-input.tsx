import {
  OTPInput as OTPInputPrimitive,
  OTPInputGroup as OTPInputGroupPrimitive,
  OTPInputSlot as OTPInputSlotPrimitive,
  OTPInputSeparator as OTPInputSeparatorPrimitive,
} from "@ui-sdk/react/otp-input";
import { cx } from "@/lib/cx";

function OTPInput({ className, ...props }: React.ComponentProps<typeof OTPInputPrimitive>) {
  return (
    <OTPInputPrimitive
      dir="ltr"
      className={cx(
        "group/otp-input flex items-center gap-2 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function OTPInputGroup({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputGroupPrimitive>) {
  return <OTPInputGroupPrimitive className={cx("flex items-center gap-1", className)} {...props} />;
}

function OTPInputSlot({ className, ...props }: React.ComponentProps<typeof OTPInputSlotPrimitive>) {
  return (
    <OTPInputSlotPrimitive
      className={cx(
        "relative flex size-8 items-center justify-center rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 text-sm data-active:z-10 data-active:inset-ring-foreground/50 data-active:ring-3 data-active:ring-ring/50 group-has-aria-invalid/otp-input:inset-ring-destructive group-has-aria-invalid/otp-input:data-active:ring-destructive/20 data-fake-caret:after:absolute data-fake-caret:after:h-4 data-fake-caret:after:w-px data-fake-caret:after:animate-pulse data-fake-caret:after:bg-foreground motion-reduce:data-fake-caret:after:animate-none",
        className,
      )}
      {...props}
    />
  );
}

function OTPInputSeparator({
  className,
  ...props
}: React.ComponentProps<typeof OTPInputSeparatorPrimitive>) {
  return (
    <OTPInputSeparatorPrimitive className={cx("text-muted-foreground", className)} {...props} />
  );
}

export { OTPInput, OTPInputGroup, OTPInputSlot, OTPInputSeparator };

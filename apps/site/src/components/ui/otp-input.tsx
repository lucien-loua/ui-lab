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
      className={cx(
        "flex items-center gap-2 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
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
  return <OTPInputGroupPrimitive className={cx("flex items-center", className)} {...props} />;
}

function OTPInputSlot({ className, ...props }: React.ComponentProps<typeof OTPInputSlotPrimitive>) {
  return (
    <OTPInputSlotPrimitive
      className={cx(
        "relative flex size-8 items-center justify-center border-y border-e border-input text-sm first:rounded-s-lg first:border-s last:rounded-e-lg data-active:z-10 data-active:border-ring data-active:ring-3 data-active:ring-ring/50 data-fake-caret:after:absolute data-fake-caret:after:h-4 data-fake-caret:after:w-px data-fake-caret:after:animate-pulse data-fake-caret:after:bg-foreground dark:bg-input/30",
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

import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import {
  PasswordInput as PasswordInputPrimitive,
  PasswordInputControl as PasswordInputControlPrimitive,
  PasswordInputToggle as PasswordInputTogglePrimitive,
} from "@ui-sdk/react/password-input";
import { cx } from "@/lib/cx";

const PasswordInput = ({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputPrimitive>) => (
  <PasswordInputPrimitive
    className={cx("relative flex w-full items-center", className)}
    {...props}
  />
);

const PasswordInputControl = ({
  className,
  ...props
}: React.ComponentProps<typeof PasswordInputControlPrimitive>) => (
  <PasswordInputControlPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 pe-9",
      className,
    )}
    {...props}
  />
);

const PasswordInputToggle = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof PasswordInputTogglePrimitive>) => (
  <PasswordInputTogglePrimitive
    className={cx(
      "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 group/password-toggle absolute inset-e-1",
      className,
    )}
    {...props}
  >
    {children ?? (
      <>
        <EyeIcon aria-hidden className="group-data-visible/password-toggle:hidden" />
        <EyeSlashIcon aria-hidden className="hidden group-data-visible/password-toggle:block" />
      </>
    )}
  </PasswordInputTogglePrimitive>
);

export { PasswordInput, PasswordInputControl, PasswordInputToggle };

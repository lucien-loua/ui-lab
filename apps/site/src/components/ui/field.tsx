import {
  Field as FieldPrimitive,
  FieldLabel as FieldLabelPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldControl as FieldControlPrimitive,
  FieldGroup as FieldGroupPrimitive,
  FieldSet as FieldSetPrimitive,
  FieldLegend as FieldLegendPrimitive,
} from "@ui-sdk/react/field";
import { cx } from "@/lib/cx";

const Field = ({ className, ...props }: React.ComponentProps<typeof FieldPrimitive>) => (
  <FieldPrimitive className={cx("group/field flex w-full flex-col gap-2", className)} {...props} />
);

const FieldLabel = ({ className, ...props }: React.ComponentProps<typeof FieldLabelPrimitive>) => (
  <FieldLabelPrimitive
    className={cx(
      "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50 group-data-invalid/field:text-destructive",
      className,
    )}
    {...props}
  />
);

const FieldDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof FieldDescriptionPrimitive>) => (
  <FieldDescriptionPrimitive
    className={cx("text-sm text-muted-foreground", className)}
    {...props}
  />
);

const FieldError = ({ className, ...props }: React.ComponentProps<typeof FieldErrorPrimitive>) => (
  <FieldErrorPrimitive className={cx("text-sm text-destructive", className)} {...props} />
);

const FieldControl = ({
  className,
  ...props
}: React.ComponentProps<typeof FieldControlPrimitive>) => (
  <FieldControlPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const FieldGroup = ({ className, ...props }: React.ComponentProps<typeof FieldGroupPrimitive>) => (
  <FieldGroupPrimitive className={cx("flex w-full flex-col gap-5", className)} {...props} />
);

const FieldSet = ({ className, ...props }: React.ComponentProps<typeof FieldSetPrimitive>) => (
  <FieldSetPrimitive className={cx("flex flex-col gap-4", className)} {...props} />
);

const FieldLegend = ({
  className,
  ...props
}: React.ComponentProps<typeof FieldLegendPrimitive>) => (
  <FieldLegendPrimitive className={cx("mb-1.5 text-base font-medium", className)} {...props} />
);

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldControl,
  FieldGroup,
  FieldSet,
  FieldLegend,
};

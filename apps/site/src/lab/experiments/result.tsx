import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cx } from "@/lib/cx";

const Result = ({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) => (
  <Field className={cx("gap-0.5", className)}>
    <FieldLabel className="font-normal text-muted-foreground">{label}</FieldLabel>
    <Input readOnly value={value} className="h-6 bg-transparent px-0 text-sm font-medium" />
  </Field>
);

export { Result };

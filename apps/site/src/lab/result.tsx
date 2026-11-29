import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cx } from "@/lib/cx";

// The agent lists components, not text: a paragraph, role="status" or <output> is invisible to
// it. A read-only Input shows an app's result to people as text and to the agent as a value.
function Result({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <Field className={cx("gap-0.5", className)}>
      <FieldLabel className="font-normal text-muted-foreground">{label}</FieldLabel>
      <Input readOnly value={value} className="h-6 bg-transparent px-0 text-sm font-medium" />
    </Field>
  );
}

export { Result };

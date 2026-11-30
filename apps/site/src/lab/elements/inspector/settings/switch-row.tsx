import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import type { Control } from "@/lab/types";

const SwitchRow = ({
  control,
  checked,
  onCheckedChange,
}: {
  control: Control;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => (
  <Field className="relative flex-row items-center justify-between gap-3 px-3 py-1.5 hover:bg-muted/60">
    <div className="flex min-w-0 flex-col gap-0.5">
      <FieldLabel className="font-mono text-xs leading-4 font-normal after:absolute after:inset-0 after:cursor-pointer">
        {control.label}
      </FieldLabel>
      <FieldDescription className="text-xs">{control.description}</FieldDescription>
    </div>
    <Switch className="relative" checked={checked} onCheckedChange={onCheckedChange}>
      <SwitchThumb />
    </Switch>
  </Field>
);

export { SwitchRow };

import type { BenchProps } from "@/lab/types";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

function CollapsibleBench({ settings, confirm, onChange }: BenchProps) {
  return (
    // A fixed height keeps the trigger in place while the centred bench changes size.
    <div className="h-48 w-80">
      <Collapsible
        disabled={settings.disabled}
        data-agent-confirm={confirm}
        onOpenChange={(_, details) => {
          onChange(details);
        }}
      >
        <CollapsibleTrigger>Delivery options</CollapsibleTrigger>
        <CollapsiblePanel keepMounted={settings.keepMounted} hiddenUntilFound={settings.findable}>
          <Field>
            <FieldLabel>Delivery note</FieldLabel>
            <Textarea placeholder="Leave it with the front desk…" />
          </Field>
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}

export { CollapsibleBench };

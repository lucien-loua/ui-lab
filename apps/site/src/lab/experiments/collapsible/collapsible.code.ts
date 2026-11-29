import type { Settings } from "@/lab/types";

const collapsibleCode = (settings: Settings) => {
  const root = [
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the delivery options"',
    settings.rtl && 'dir="rtl"',
    ...(settings.cancel
      ? [
          "onOpenChange={(open, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
  ].filter(Boolean);
  const panel = [settings.keepMounted && "keepMounted", settings.findable && "hiddenUntilFound"]
    .filter(Boolean)
    .join(" ");

  return `import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Field, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

function DeliveryOptions() {
  return (
    <Collapsible${root.length ? `\n${root.map((line) => `      ${line}`).join("\n")}\n    ` : ""}>
      <CollapsibleTrigger>Delivery options</CollapsibleTrigger>
      <CollapsiblePanel${panel ? ` ${panel}` : ""}>
        <Field>
          <FieldLabel>Delivery note</FieldLabel>
          <Textarea placeholder="Leave it with the front desk…" />
        </Field>
      </CollapsiblePanel>
    </Collapsible>
  );
}

export { DeliveryOptions };
`;
};

export { collapsibleCode };

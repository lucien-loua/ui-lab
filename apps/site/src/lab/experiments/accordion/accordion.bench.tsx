import type { BenchProps } from "@/lab/types";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch, SwitchThumb } from "@/components/ui/switch";

function Section({
  value,
  title,
  disabled,
  confirm,
  children,
}: {
  value: string;
  title: string;
  disabled?: boolean;
  confirm?: string;
  children: React.ReactNode;
}) {
  return (
    <AccordionItem value={value} disabled={disabled} data-agent-confirm={confirm}>
      <AccordionHeader>
        <AccordionTrigger>{title}</AccordionTrigger>
      </AccordionHeader>
      <AccordionPanel>{children}</AccordionPanel>
    </AccordionItem>
  );
}

function AccordionBench({ settings, confirm, onChange }: BenchProps) {
  return (
    // A fixed height keeps the titles in place while the centred bench changes size.
    <div className="h-80">
      <Accordion
        key={`${settings.multiple}${settings.keepOpen}`}
        role="group"
        aria-label="Account settings"
        defaultValue={["profile"]}
        multiple={settings.multiple}
        collapsible={!settings.keepOpen}
        keepMounted={!settings.unmount}
        onValueChange={(_, details) => {
          onChange(details);
        }}
        className="w-80"
      >
        <Section value="profile" title="Profile">
          <Field>
            <FieldLabel>Display name</FieldLabel>
            <Input name="displayName" placeholder="Ada Lovelace" />
          </Field>
        </Section>
        <Section value="alerts" title="Alerts">
          <Field className="flex-row items-center justify-between">
            <FieldLabel>Weekly digest</FieldLabel>
            <Switch name="digest">
              <SwitchThumb />
            </Switch>
          </Field>
        </Section>
        <Section value="payment" title="Payment" disabled={settings.disabled} confirm={confirm}>
          <Field disabled={settings.disabled}>
            <FieldLabel>Invoice email</FieldLabel>
            <Input name="invoiceEmail" type="email" placeholder="billing@example.com" />
          </Field>
        </Section>
      </Accordion>
    </div>
  );
}

export { AccordionBench };

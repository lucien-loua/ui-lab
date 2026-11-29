import type { Settings } from "@/lab/types";

const section = (attributes: string, title: string, content: string) =>
  `      <AccordionItem ${attributes}>
        <AccordionHeader>
          <AccordionTrigger>${title}</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
${content}
        </AccordionPanel>
      </AccordionItem>`;

const accordionCode = (settings: Settings) => {
  const root = [
    "render={<fieldset />}",
    'aria-label="Account settings"',
    'defaultValue={["profile"]}',
    settings.multiple && "multiple",
    settings.keepOpen && "collapsible={false}",
    !settings.unmount && "keepMounted",
    settings.rtl && 'dir="rtl"',
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
    'className="w-80"',
  ].filter(Boolean);
  const payment = [
    'value="payment"',
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the payment section"',
  ]
    .filter(Boolean)
    .join(" ");

  return `import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch, SwitchThumb } from "@/components/ui/switch";

function AccountSettings() {
  return (
    <Accordion
${root.map((line) => `      ${line}`).join("\n")}
    >
${section(
  'value="profile"',
  "Profile",
  `          <Field>
            <FieldLabel>Display name</FieldLabel>
            <Input name="displayName" placeholder="Ada Lovelace" />
          </Field>`,
)}
${section(
  'value="alerts"',
  "Alerts",
  `          <Field className="flex-row items-center justify-between">
            <FieldLabel>Weekly digest</FieldLabel>
            <Switch name="digest">
              <SwitchThumb />
            </Switch>
          </Field>`,
)}
${section(
  payment,
  "Payment",
  `          <Field${settings.disabled ? " disabled" : ""}>
            <FieldLabel>Invoice email</FieldLabel>
            <Input name="invoiceEmail" type="email" placeholder="billing@example.com" />
          </Field>`,
)}
    </Accordion>
  );
}

export { AccountSettings };
`;
};

export { accordionCode };

import type { Settings } from "@/lab/types";

function tabsCode(settings: Settings) {
  const root = [
    'defaultValue="profile"',
    settings.vertical && 'orientation="vertical"',
    settings.manual && 'activation="manual"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
    ...(settings.cancel
      ? [
          "onValueChange={(value, details) => {",
          '  if (details.source === "agent") details.cancel();',
          "}}",
        ]
      : []),
    'className="w-80"',
  ].filter(Boolean);
  const panel = (value: string) =>
    `<TabsPanel value="${value}"${settings.keepMounted ? " keepMounted" : ""} className="flex flex-col gap-4 pt-2 not-data-selected:hidden">`;
  const billing = settings.disabled ? " disabled" : "";

  return `import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch, SwitchThumb } from "@/components/ui/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";

function SwitchField({ label, name }: { label: string; name: string }) {
  return (
    <Field className="flex-row items-center justify-between">
      <FieldLabel>{label}</FieldLabel>
      <Switch name={name}>
        <SwitchThumb />
      </Switch>
    </Field>
  );
}

function SettingsTabs() {
  return (
    <Tabs
${root.map((line) => `      ${line}`).join("\n")}
    >
      <TabsList aria-label="Settings"${settings.confirm ? ' data-agent-confirm="Changes the settings tab"' : ""}>
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
        <TabsTab value="billing"${billing}>Billing</TabsTab>
      </TabsList>
      ${panel("profile")}
        <Field>
          <FieldLabel>Display name</FieldLabel>
          <Input name="displayName" placeholder="Ada Lovelace" />
        </Field>
      </TabsPanel>
      ${panel("notifications")}
        <SwitchField label="Weekly digest" name="digest" />
        <SwitchField label="Email me" name="notificationsEmail" />
      </TabsPanel>
      ${panel("billing")}
        <Field>
          <FieldLabel>Billing email</FieldLabel>
          <Input name="billingEmail" type="email" placeholder="billing@example.com" />
        </Field>
        <SwitchField label="Email me" name="billingEmailMe" />
      </TabsPanel>
    </Tabs>
  );
}

export { SettingsTabs };
`;
}

export { tabsCode };

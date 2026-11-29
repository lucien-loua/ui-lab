import type { BenchProps } from "@/lab/types";
import { Field, FieldLabel } from "@/components/ui/field";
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

function TabsBench({ settings, confirm, onChange }: BenchProps) {
  const keepMounted = settings.keepMounted;
  return (
    <Tabs
      key={`${settings.vertical}`}
      defaultValue="profile"
      orientation={settings.vertical ? "vertical" : "horizontal"}
      activation={settings.manual ? "manual" : "automatic"}
      onValueChange={(_, details) => {
        onChange(details);
      }}
      className="w-80"
    >
      <TabsList aria-label="Settings" data-agent-confirm={confirm}>
        <TabsTab value="profile">Profile</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
        <TabsTab value="billing" disabled={settings.disabled}>
          Billing
        </TabsTab>
      </TabsList>
      <TabsPanel
        value="profile"
        keepMounted={keepMounted}
        className="flex flex-col gap-4 pt-2 not-data-selected:hidden"
      >
        <Field>
          <FieldLabel>Display name</FieldLabel>
          <Input name="displayName" placeholder="Ada Lovelace" />
        </Field>
      </TabsPanel>
      <TabsPanel
        value="notifications"
        keepMounted={keepMounted}
        className="flex flex-col gap-4 pt-2 not-data-selected:hidden"
      >
        <SwitchField label="Weekly digest" name="digest" />
        <SwitchField label="Email me" name="notificationsEmail" />
      </TabsPanel>
      <TabsPanel
        value="billing"
        keepMounted={keepMounted}
        className="flex flex-col gap-4 pt-2 not-data-selected:hidden"
      >
        <Field>
          <FieldLabel>Billing email</FieldLabel>
          <Input name="billingEmail" type="email" placeholder="billing@example.com" />
        </Field>
        <SwitchField label="Email me" name="billingEmailMe" />
      </TabsPanel>
    </Tabs>
  );
}

export { TabsBench };

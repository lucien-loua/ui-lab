import type { Settings } from "@/lab/types";

const lines = (props: (string | false | undefined)[]) =>
  props.map((prop) => `\n          ${prop}`).join("");

const switchCode = (settings: Settings) => {
  const shared = [settings.disabled && "disabled", settings.readOnly && "readOnly"].filter(Boolean);
  const backups = [
    'name="backups"',
    ...shared,
    settings.confirm && 'data-agent-confirm="Changes automatic backups"',
  ].filter(Boolean);
  const refusal = settings.cancel
    ? `
            if (source === "agent") throw new Error("Not allowed for agents");`
    : "";

  return `import { announce } from "@ui-sdk/core";
import { useState } from "react";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch, SwitchThumb } from "@/components/ui/switch";

// Replace with your request. It rejects when the server refuses.
const save = (_checked: boolean) => new Promise((resolve) => setTimeout(resolve, 600));

const row = "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1";
const control = "col-start-2 row-span-2 row-start-1";

function NotificationSettings() {
  const [status, setStatus] = useState("Nothing yet");

  return (
    <div className="flex w-80 flex-col gap-6"${settings.rtl ? ' dir="rtl"' : ""}>
      <Field className={row}>
        <FieldLabel>Weekly digest</FieldLabel>
        <Switch${lines(['name="digest"', ...shared])}
          className={control}
        >
          <SwitchThumb />
        </Switch>
        <FieldDescription>Applies at once.</FieldDescription>
      </Field>
      <Field className={row}>
        <FieldLabel>Automatic backups</FieldLabel>
        <Switch${lines(backups)}
          className={control}
          onSave={async (checked${settings.cancel ? ", { source }" : ""}) => {${refusal}
            setStatus("Saving");
            await save(checked);
            setStatus(checked ? "Saved on" : "Saved off");
          }}
          onSaveError={() => {
            setStatus("Couldn't save. Try again.");
            announce("Couldn't save. Try again.");
          }}
        >
          <SwitchThumb />
        </Switch>
        <FieldDescription>Saved before it shows.</FieldDescription>
      </Field>
      <Field className="gap-0.5">
        <FieldLabel className="font-normal text-muted-foreground">Last save</FieldLabel>
        <Input readOnly value={status} className="h-6 bg-transparent px-0 text-sm font-medium" />
      </Field>
    </div>
  );
}

export { NotificationSettings };
`;
};

export { switchCode };

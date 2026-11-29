import { announce } from "@ui-sdk/core";
import { useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/result";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Switch, SwitchThumb } from "@/components/ui/switch";

const saveDelay = 300;
const slowDelay = 2000;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Setting({
  label,
  description,
  children,
}: {
  label: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Field className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
      <FieldLabel>{label}</FieldLabel>
      <div className="col-start-2 row-span-2 row-start-1">{children}</div>
      <FieldDescription>{description}</FieldDescription>
    </Field>
  );
}

function SwitchBench({ settings, confirm, onChange }: BenchProps) {
  const [status, setStatus] = useState("Nothing yet");

  return (
    <div className="flex w-80 flex-col gap-6">
      <Setting label="Weekly digest" description="Applies at once.">
        <Switch
          name="digest"
          disabled={settings.disabled}
          readOnly={settings.readOnly}
          onCheckedChange={(_, details) => {
            onChange(details);
          }}
        >
          <SwitchThumb />
        </Switch>
      </Setting>
      <Setting label="Automatic backups" description="Saved before it shows.">
        <Switch
          name="backups"
          disabled={settings.disabled}
          readOnly={settings.readOnly}
          data-agent-confirm={confirm}
          onSave={async (checked, { source }) => {
            if (!onChange({ source: source ?? "programmatic", cancel: () => {} }))
              throw new Error("Refused");
            setStatus("Saving");
            await wait(settings.slow ? slowDelay : saveDelay);
            if (settings.fails) throw new Error("Couldn't save");
            setStatus(`Saved ${checked ? "on" : "off"}`);
          }}
          onSaveError={() => {
            setStatus("Couldn't save. Try again.");
            announce("Couldn't save. Try again.");
          }}
        >
          <SwitchThumb />
        </Switch>
      </Setting>
      <Result label="Last save" value={status} />
    </div>
  );
}

export { SwitchBench };

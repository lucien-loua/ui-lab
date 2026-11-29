import { UploadSimpleIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/result";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { wait } from "@/lib/wait";

const cannotCancel = () => {
  // The app refuses a click by returning early, so there is nothing to cancel.
};

const publishDelay = 1200;

const ButtonBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Nothing yet");
  const hint = useId();
  const ready = title.trim() !== "";

  return (
    <div className="flex w-72 flex-col gap-6">
      <Field>
        <FieldLabel>Title</FieldLabel>
        <Input
          value={title}
          onValueChange={(value) => {
            setTitle(value);
          }}
        />
      </Field>
      <div className="flex flex-col gap-2">
        <Button
          disabled={!ready}
          focusableWhenDisabled={!settings.unfocusable}
          aria-describedby={ready ? undefined : hint}
          pendingAnnouncement="Publishing"
          data-agent-confirm={confirm}
          onClick={async (_, { source }) => {
            if (!onChange({ source, cancel: cannotCancel })) {
              return;
            }
            setStatus("Publishing");
            await wait(publishDelay);
            if (settings.fails) {
              setStatus("Couldn't publish. Try again.");
              throw new Error("Couldn't publish");
            }
            setStatus(`Published ${title.trim()}`);
          }}
        >
          <UploadSimpleIcon data-icon="inline-start" />
          Publish
        </Button>
        <p id={hint} className="text-sm text-muted-foreground" hidden={ready}>
          Add a title to publish.
        </p>
      </div>
      <Result label="Last action" value={status} />
    </div>
  );
};

export { ButtonBench, publishDelay };

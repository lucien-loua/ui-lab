import type { Settings } from "@/lab/types";

const buttonCode = (settings: Settings) => {
  const props = [
    "disabled={!ready}",
    !settings.unfocusable && "focusableWhenDisabled",
    "aria-describedby={ready ? undefined : hint}",
    'pendingAnnouncement="Publishing"',
    settings.confirm && 'data-agent-confirm="Publishes the page"',
  ].filter(Boolean);
  const failure = settings.fails
    ? `      setStatus("Couldn't publish. Try again.");
      throw new Error("Couldn't publish");`
    : `      setStatus(\`Published \${title.trim()}\`);`;

  return `import { UploadSimpleIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function PublishForm() {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("Nothing yet");
  const hint = useId();
  const ready = title.trim() !== "";

  return (
    <div className="flex w-72 flex-col gap-6">
      <Field>
        <FieldLabel>Title</FieldLabel>
        <Input value={title} onValueChange={(value) => setTitle(value)} />
      </Field>
      <div className="flex flex-col gap-2">
        <Button
${props.map((line) => `          ${line}`).join("\n")}
          onClick={async () => {
            setStatus("Publishing");
            await wait(1200);
${failure}
          }}
        >
          <UploadSimpleIcon data-icon="inline-start" />
          Publish
        </Button>
        <p id={hint} className="text-sm text-muted-foreground" hidden={ready}>
          Add a title to publish.
        </p>
      </div>
      <Field className="gap-0.5">
        <FieldLabel className="font-normal text-muted-foreground">Last action</FieldLabel>
        <Input readOnly value={status} className="h-6 bg-transparent px-0 text-sm font-medium" />
      </Field>
    </div>
  );
}

export { PublishForm };
`;
};

export { buttonCode };

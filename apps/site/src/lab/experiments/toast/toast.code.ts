import type { Settings } from "@/lab/types";

const toastCode = (settings: Settings) => {
  const options = [
    'description: "Moved out of your inbox.",',
    settings.persistent && "duration: Infinity,",
    "action: {",
    '  label: "Undo",',
    ...(settings.slow
      ? [
          "  onAction: async (_event, details) => {",
          ...(settings.cancel ? ['    if (details.source === "agent") return;'] : []),
          "    await wait(1200);",
          '    setStatus("In inbox");',
          "  },",
        ]
      : [
          "  onAction: (_event, details) => {",
          ...(settings.cancel ? ['    if (details.source === "agent") return;'] : []),
          '    setStatus("In inbox");',
          "  },",
        ]),
    "},",
  ].filter(Boolean);
  const wrapper = ['className="flex w-72 flex-col gap-6"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { createToaster } from "@ui-sdk/react/toast";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@/components/ui/toast";
${settings.slow ? "\nconst wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));\n" : ""}
function ArchiveMessage() {
  const toaster = useMemo(() => createToaster(), []);
  const [status, setStatus] = useState("In inbox");

  useEffect(() => () => toaster.dismiss(), [toaster]);

  return (
    <div ${wrapper}>
      <Field>
        <FieldLabel>Message status</FieldLabel>
        <Input readOnly value={status} />
      </Field>
      <Button
${settings.confirm ? '        data-agent-confirm="Archives the message"\n' : ""}        onClick={() => {
          setStatus("Archived");
          toaster("Message archived", {
${options.map((line) => `            ${line}`).join("\n")}
          });
        }}
      >
        Archive message
      </Button>
      <ToastRegion toaster={toaster} side="${settings.top ? "top" : "bottom"}" align="${settings.end ? "end" : "center"}">
        {() => (
          <Toast>
            <div className="flex flex-col gap-1">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction>{(state) => (state.pending ? "Restoring…" : "Undo")}</ToastAction>
          </Toast>
        )}
      </ToastRegion>
    </div>
  );
}

export { ArchiveMessage };
`;
};

export { toastCode };

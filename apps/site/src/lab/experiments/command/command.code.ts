import type { Settings } from "@/lab/types";

const commandCode = (settings: Settings) => {
  const wrapper = ['className="flex w-80 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");
  const cancel = settings.cancel
    ? `
        onQueryChange={(_, details) => {
          if (details.source === "agent") details.cancel();
        }}`
    : "";

  return `import { createCommandController } from "@ui-sdk/react/command";
import { useMemo, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPage,
} from "@/components/ui/command";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
${settings.slow ? "\nconst wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));\n" : ""}
function CommandMenu() {
  const controller = useMemo(() => createCommandController(), []);
  const [pages, setPages] = useState<string[]>([]);
  const [last, setLast] = useState("Nothing yet");
  return (
    <div ${wrapper}>
      <Command
        controller={controller}
        pages={pages}
        onPagesChange={setPages}${settings.autoHighlight ? "\n        autoHighlight" : ""}${cancel}
        onAction={${settings.slow ? "async " : ""}(value) => {
          if (value === "back") {
            controller.pop();
            return;
          }${settings.slow ? '\n          if (value === "share") {\n            setLast("Sharing…");\n            await wait(1200);\n          }' : ""}
          setLast(value);
        }}
      >
        <CommandInput aria-label="Search commands" placeholder="Type a command or search…" />
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandList className="max-h-56 overflow-y-auto">
          <CommandPage>
            <CommandGroup>
              <CommandGroupLabel>Suggestions</CommandGroupLabel>
              <CommandItem value="new-document">New document</CommandItem>
              <CommandItem value="share" keywords={["send", "invite"]}>
                Share
              </CommandItem>
              <CommandItem value="theme" page="theme">
                Change theme…
              </CommandItem>
            </CommandGroup>
            <CommandGroup>
              <CommandGroupLabel>Account</CommandGroupLabel>
              <CommandItem value="publish"${settings.confirm ? ' data-agent-confirm="Publishes the site"' : ""}>
                Publish site
              </CommandItem>
              <CommandItem value="delete" disabled>
                Delete account
              </CommandItem>
            </CommandGroup>
          </CommandPage>
          <CommandPage value="theme">
            {["Light", "Dark", "System"].map((theme) => (
              <CommandItem key={theme} value={theme.toLowerCase()}>
                {theme}
              </CommandItem>
            ))}
          </CommandPage>
          {pages.length > 0 && <CommandItem value="back">Go back</CommandItem>}
        </CommandList>
      </Command>
      <Field>
        <FieldLabel>Last command</FieldLabel>
        <Input readOnly value={last} />
      </Field>
    </div>
  );
}

export { CommandMenu };
`;
};

export { commandCode };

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
import { Result } from "@/lab/experiments/result";
import { wait } from "@/lab/lib/wait";
import type { BenchProps } from "@/lab/types";
import { createCommandController } from "@ui-sdk/react/command";

const themes = ["Light", "Dark", "System"];

const CommandBench = ({ settings, confirm, onChange }: BenchProps) => {
  const controller = useMemo(() => createCommandController(), []);
  const [pages, setPages] = useState<string[]>([]);
  const [last, setLast] = useState("Nothing yet");
  return (
    <div className="flex w-80 flex-col gap-4 in-data-sized:w-full">
      <Command
        controller={controller}
        pages={pages}
        onPagesChange={(next, details) => {
          if (onChange(details)) {
            setPages(next);
          }
        }}
        onQueryChange={(_, details) => {
          onChange(details);
        }}
        autoHighlight={settings.autoHighlight}
        onAction={async (value) => {
          if (value === "back") {
            controller.pop();
            return;
          }
          if (value === "share" && settings.slow) {
            setLast("Sharing…");
            await wait(1200);
          }
          setLast(value);
        }}
      >
        <CommandInput aria-label="Search commands" placeholder="Type a command or search…" />
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandList className="max-h-56 overflow-y-auto scrollbar-none scroll-fade-y">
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
              <CommandItem value="publish" data-agent-confirm={confirm}>
                Publish site
              </CommandItem>
              <CommandItem value="delete" disabled>
                Delete account
              </CommandItem>
            </CommandGroup>
          </CommandPage>
          <CommandPage value="theme">
            {themes.map((theme) => (
              <CommandItem key={theme} value={theme.toLowerCase()}>
                {theme}
              </CommandItem>
            ))}
          </CommandPage>
          {pages.length > 0 && <CommandItem value="back">Go back</CommandItem>}
        </CommandList>
      </Command>
      <Result label="Last command" value={last} />
    </div>
  );
};

export { CommandBench };

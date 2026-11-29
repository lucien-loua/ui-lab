import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const tooltipCode = (settings: Settings) => {
  const root = [
    settings.shortcut && 'shortcut="mod+shift+l"',
    settings.quiet && "disabled",
    settings.cancel &&
      'onOpenChange={(open, details) => {\n  if (details.source === "agent") details.cancel();\n}}',
  ].filter(Boolean);
  const trigger = [
    'aria-label="Add to library"',
    settings.blocked && 'aria-disabled="true"',
    settings.confirm && 'data-agent-confirm="Saves to the library"',
    'className="size-8 px-0"',
    settings.blocked ? "onClick={() => {}}" : "onClick={() => setSaved((value) => !value)}",
  ].filter(Boolean);
  const wrapper = ['className="flex w-64 flex-col items-start gap-6"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");
  const open = root.length === 0 ? "<Tooltip>" : `<Tooltip\n${indent(root.join("\n"), 8)}\n      >`;
  const text = settings.blocked ? "Sign in to save to your library" : "Add to library";

  return `import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
${settings.shortcut ? "  TooltipShortcut,\n" : ""}  TooltipTrigger,
} from "@/components/ui/tooltip";

function SaveToLibrary() {
  const [saved, setSaved] = useState(false);
  return (
    <div ${wrapper}>
      ${open}
        <TooltipTrigger
${trigger.map((line) => `          ${line}`).join("\n")}
        >
          <BookmarkSimpleIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>
          ${text}${settings.shortcut ? "\n          <TooltipShortcut />" : ""}
        </TooltipContent>
      </Tooltip>
      <Field>
        <FieldLabel>Library</FieldLabel>
        <Input readOnly value={saved ? "Saved" : "Not saved"} />
      </Field>
    </div>
  );
}

export { SaveToLibrary };
`;
};

export { tooltipCode };

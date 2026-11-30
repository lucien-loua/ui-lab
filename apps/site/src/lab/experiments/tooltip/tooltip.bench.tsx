import { BookmarkSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { Result } from "@/lab/experiments/result";
import { Tooltip, TooltipContent, TooltipShortcut, TooltipTrigger } from "@/components/ui/tooltip";
import type { BenchProps } from "@/lab/types";

const TooltipBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [saved, setSaved] = useState(false);
  return (
    <div className="flex w-64 flex-col items-start gap-6 in-data-sized:w-full">
      <Tooltip
        shortcut={settings.shortcut ? "mod+shift+l" : undefined}
        disabled={settings.quiet}
        onOpenChange={(_, details) => {
          onChange(details);
        }}
      >
        <TooltipTrigger
          aria-label="Add to library"
          aria-disabled={settings.blocked || undefined}
          data-agent-confirm={confirm}
          className="size-8 px-0"
          onClick={() => {
            if (!settings.blocked) {
              setSaved((value) => !value);
            }
          }}
        >
          <BookmarkSimpleIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>
          {settings.blocked ? "Sign in to save to your library" : "Add to library"}
          {settings.shortcut && <TooltipShortcut />}
        </TooltipContent>
      </Tooltip>
      <Result label="Library" value={saved ? "Saved" : "Not saved"} className="w-full" />
    </div>
  );
};

export { TooltipBench };

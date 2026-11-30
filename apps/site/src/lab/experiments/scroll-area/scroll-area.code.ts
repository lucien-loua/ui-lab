import type { Settings } from "@/lab/types";

const watch = `
// Watched rather than read off scroll events, which a restored or too short area never sends.
const watchEnd = (end: Element, reached: () => void) => {
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      reached();
    }
  });
  observer.observe(end);
  return () => {
    observer.disconnect();
  };
};
`;

const sentinel = `
            <span
              aria-hidden
              ref={(end) => (end === null ? undefined : watchEnd(end, () => setRead(true)))}
            />`;

const scrollAreaCode = (settings: Settings) => {
  const { gated } = settings;
  const root = [
    'type="auto"',
    settings.confirm && 'data-agent-confirm="Uses the release notes"',
    settings.secret && "data-agent-secret",
    settings.rtl && 'dir="rtl"',
    'className="h-48 w-72 rounded-lg inset-ring inset-ring-border"',
  ]
    .filter(Boolean)
    .join("\n      ");

  return `${gated ? 'import { useState } from "react";\n' : ""}import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";

const notes = Array.from({ length: 20 }, (_, index) => \`Release \${20 - index}: fixes and polish.\`);
${gated ? watch : ""}
function ReleaseNotes({ onAccept }: { onAccept: () => void }) {${gated ? "\n  const [read, setRead] = useState(false);" : ""}
  return (
    <ScrollArea
      ${root}
    >
      <ScrollAreaViewport render={<section />} aria-label="Release notes">
        <ScrollAreaContent className="flex flex-col gap-2 p-3 text-sm">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}${gated ? sentinel : ""}
          <Button size="sm"${gated ? " disabled={!read}" : ""} onClick={onAccept}>
            Accept
          </Button>
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar>
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
      <ScrollAreaScrollToEnd className="absolute inset-e-4 bottom-2 not-data-visible:hidden">
        Jump to end
      </ScrollAreaScrollToEnd>
    </ScrollArea>
  );
}

export { ReleaseNotes };
`;
};

export { scrollAreaCode };

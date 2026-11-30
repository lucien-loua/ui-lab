import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaScrollToEnd,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const notes = Array.from({ length: 20 }, (_, index) => `Release ${20 - index}: fixes and polish.`);

// Watched rather than read off scroll events, which a restored or too short area never sends.
const watchEnd = (end: Element, reached: () => void) => {
  if (typeof IntersectionObserver === "undefined") {
    return () => null;
  }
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

const ScrollAreaBench = ({ settings, confirm }: BenchProps) => {
  const [read, setRead] = useState(false);
  const [accepted, setAccepted] = useState(false);
  return (
    <div className="flex w-72 flex-col gap-4 in-data-sized:w-full">
      <ScrollArea
        type="auto"
        data-agent-confirm={confirm}
        className="h-48 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border"
      >
        <ScrollAreaViewport render={<section />} aria-label="Release notes">
          <ScrollAreaContent className="flex flex-col gap-2 p-3 text-sm">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
            <span
              aria-hidden
              ref={(end) => {
                const stop =
                  end === null
                    ? undefined
                    : watchEnd(end, () => {
                        setRead(true);
                      });
                return () => {
                  stop?.();
                };
              }}
            />
            <Button
              size="sm"
              disabled={settings.gated && !read}
              onClick={() => {
                setAccepted(true);
              }}
            >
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
      <Result label="Accepted" value={accepted ? "Yes" : "No"} />
    </div>
  );
};

export { ScrollAreaBench };

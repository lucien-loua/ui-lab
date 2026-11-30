import { useEffect, useRef } from "react";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { useLab } from "@/lab/context";
import { Approval } from "@/lab/elements/bench/approval";
import { observeBounds } from "@/lab/elements/bench/observe-bounds";

const BenchView = () => {
  const { state, actions, meta } = useLab();
  const { settings, width } = state;
  const { Bench } = meta.experiment;
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = main.current;
    return element === null ? undefined : observeBounds(element);
  }, []);

  return (
    <main ref={main} aria-label="Bench" className="relative h-full">
      <ScrollArea className="h-full">
        <ScrollAreaViewport
          aria-label="Component"
          render={<section />}
          className="scroll-fade-y has-data-[slot$=-backdrop]:static has-data-[slot$=-backdrop]:mask-none"
        >
          <ScrollAreaContent className="flex min-h-full min-w-fit p-6">
            <div className="m-auto">
              <div
                dir={settings.rtl ? "rtl" : "ltr"}
                data-sized={width === null ? undefined : ""}
                style={width === null ? undefined : { width }}
                className="outline-offset-4 data-sized:outline-1 data-sized:outline-border data-sized:outline-dashed"
                data-agent-secret={settings.secret ? "" : undefined}
              >
                <Bench
                  settings={settings}
                  confirm={settings.confirm ? meta.experiment.confirm : undefined}
                  onChange={(details) => {
                    if (!settings.cancel || details.source !== "agent") {
                      return true;
                    }
                    details.cancel();
                    actions.log("app", "Cancelled the agent's change in onValueChange");
                    return false;
                  }}
                />
              </div>
            </div>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollArea>
      <Approval />
    </main>
  );
};

export { BenchView };

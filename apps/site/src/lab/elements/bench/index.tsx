import { Suspense, useEffect, useRef } from "react";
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
      <div className="h-full overflow-auto scroll-fade-y scrollbar-thin scrollbar-thumb-foreground/45 scrollbar-track-transparent has-data-[slot$=-backdrop]:mask-none">
        <div className="flex min-h-full min-w-fit p-6">
          <div className="m-auto">
            <div
              dir={settings.rtl ? "rtl" : "ltr"}
              data-sized={width === null ? undefined : ""}
              style={width === null ? undefined : { width }}
              className="outline-offset-4 data-sized:outline-1 data-sized:outline-border data-sized:outline-dashed"
              data-agent-secret={settings.secret ? "" : undefined}
            >
              <Suspense>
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
              </Suspense>
            </div>
          </div>
        </div>
      </div>
      <Approval />
    </main>
  );
};

export { BenchView };

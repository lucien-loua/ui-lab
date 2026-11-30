import { useEffect, useRef } from "react";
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
      <div className="flex h-full overflow-auto p-6 scrollbar-none scroll-fade-y">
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
      </div>
      <Approval />
    </main>
  );
};

export { BenchView };

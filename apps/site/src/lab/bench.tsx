import { cn } from "cn";
import { useEffect, useRef } from "react";
import { useLab } from "@/lab/context";
import { Button } from "@/components/ui/button";

// The component under test, alone, with the agent's question over it when one is waiting.
const observeBench = (element: HTMLElement) => {
  const measure = () => {
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--bench-top", `${rect.top}px`);
    element.style.setProperty("--bench-left", `${rect.left}px`);
    element.style.setProperty("--bench-right", `${window.innerWidth - rect.right}px`);
    element.style.setProperty("--bench-bottom", `${window.innerHeight - rect.bottom}px`);
    element.style.setProperty("--bench-height", `${rect.height}px`);
  };
  measure();
  const observer = new ResizeObserver(measure);
  observer.observe(element);
  window.addEventListener("resize", measure);
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", measure);
  };
};

const BenchView = () => {
  const { state, actions, meta } = useLab();
  const { settings, width, pending } = state;
  const { Bench } = meta.experiment;
  const main = useRef<HTMLElement>(null);

  // A popup in the top layer ignores its ancestors, so it covers the whole window. These give
  // a bench the area it can be confined to, to leave the lab's panels visible.
  useEffect(() => {
    const element = main.current;
    return element === null ? undefined : observeBench(element);
  }, []);

  return (
    <main ref={main} aria-label="Bench" className="relative h-full">
      <div className="flex h-full overflow-auto p-6 scrollbar-none scroll-fade-y">
        {/* m-auto centres the component and still lets a tall one scroll. */}
        <div className="m-auto">
          <div
            dir={settings.rtl ? "rtl" : "ltr"}
            data-sized={width === null ? undefined : ""}
            // A width of your choosing, outlined so its edges show.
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
      {/* Always mounted: persistentElements is read when a modal opens, so a bar that only
          exists while a step waits would be inert under the dialog that step opened. */}
      <div
        data-agent-hidden
        className={cn(
          "absolute inset-x-4 bottom-4 z-20 flex-wrap items-center justify-between gap-3 rounded-xl border border-transparent inset-ring bg-clip-padding inset-ring-foreground/50 bg-muted p-4 text-sm",
          pending ? "flex" : "hidden",
        )}
      >
        {pending && (
          <>
            {/* Only the text: a live region and its ancestors stay usable under a modal. */}
            <p role="alert">
              The agent wants to run <code>{pending.step.action}</code> on{" "}
              <strong>{pending.step.label ?? pending.step.ref}</strong>
              {pending.step.args.length > 0 && <> with {JSON.stringify(pending.step.args)}</>}.
              {pending.step.confirm !== undefined && pending.step.confirm !== "" && (
                <> {pending.step.confirm}.</>
              )}
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  pending.answer(false);
                }}
              >
                Refuse
              </Button>
              <Button
                onClick={() => {
                  pending.answer(true);
                }}
              >
                Allow
              </Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
};

export { BenchView };

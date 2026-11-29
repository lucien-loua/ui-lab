import { useLab } from "@/lab/context";
import { Button } from "@/components/ui/button";
import { cx } from "@/lib/cx";

// The component under test, alone, with the agent's question over it when one is waiting.
function BenchView() {
  const { state, actions, meta } = useLab();
  const { settings, width, pending } = state;
  const { Bench } = meta.experiment;
  return (
    <main aria-label="Bench" className="relative h-full">
      <div className="flex h-full overflow-auto p-6">
        {/* m-auto centres the component and still lets a tall one scroll. */}
        <div className="m-auto">
          <div
            dir={settings.rtl ? "rtl" : "ltr"}
            data-sized={width ? "" : undefined}
            // A width of your choosing, outlined so its edges show.
            style={width ? { width } : undefined}
            className="outline-offset-4 data-sized:outline-1 data-sized:outline-border data-sized:outline-dashed"
            data-agent-confirm={settings.confirm ? meta.experiment.confirm : undefined}
            data-agent-secret={settings.secret ? "" : undefined}
          >
            <Bench
              settings={settings}
              onChange={(details) => {
                if (!settings.cancel || details.source !== "agent") return true;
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
        className={cx(
          "absolute inset-x-4 bottom-4 flex-wrap items-center justify-between gap-3 rounded-xl border border-transparent inset-ring bg-clip-padding inset-ring-foreground/50 bg-muted p-4 text-sm",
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
              {pending.step.confirm && <> {pending.step.confirm}.</>}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => pending.answer(false)}>
                Refuse
              </Button>
              <Button onClick={() => pending.answer(true)}>Allow</Button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export { BenchView };

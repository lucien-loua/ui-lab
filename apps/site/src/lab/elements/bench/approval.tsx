import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { useLab } from "@/lab/context";

const Approval = () => {
  const { state, actions } = useLab();
  const { pending } = state;
  const answer = (event: React.MouseEvent, yes: boolean) => {
    if (pending !== null && event.detail <= 1) {
      actions.answer(pending.id, yes);
    }
  };
  return (
    <div
      data-agent-hidden
      className={cn(
        "absolute inset-x-4 bottom-4 z-20 flex-wrap items-center justify-between gap-3 rounded-xl border border-transparent inset-ring bg-clip-padding inset-ring-foreground/50 bg-muted p-4 text-sm",
        pending ? "flex" : "hidden",
      )}
    >
      {pending && (
        <>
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
              onClick={(event) => {
                answer(event, false);
              }}
            >
              Refuse
            </Button>
            <Button
              onClick={(event) => {
                answer(event, true);
              }}
            >
              Allow
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export { Approval };

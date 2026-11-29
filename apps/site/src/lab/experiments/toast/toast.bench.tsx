import { createToaster } from "@ui-sdk/react/toast";
import { useEffect, useMemo, useState } from "react";
import type { BenchProps } from "@/lab/types";
import { Result } from "@/lab/result";
import { Button } from "@/components/ui/button";
import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastRegion,
  ToastTitle,
} from "@/components/ui/toast";
import { wait } from "@/lib/wait";

// The region is fixed to the window. The lab confines it to the bench, so its panels stay visible.
const benchEdges =
  "data-[side=bottom]:bottom-[var(--bench-bottom,0px)] data-[side=top]:top-[var(--bench-top,0px)] data-[align=center]:left-[calc((var(--bench-left,0px)+100vw-var(--bench-right,0px))/2)] data-[align=end]:right-[var(--bench-right,0px)] rtl:data-[align=end]:right-auto rtl:data-[align=end]:left-[var(--bench-left,0px)]";

const ToastBench = ({ settings, confirm, onChange }: BenchProps) => {
  const toaster = useMemo(() => createToaster(), []);
  const [status, setStatus] = useState("In inbox");

  useEffect(
    () => () => {
      toaster.dismiss();
    },
    [toaster],
  );

  return (
    <div className="flex w-72 flex-col gap-6">
      <Result label="Message status" value={status} />
      <div>
        <Button
          data-agent-confirm={confirm}
          onClick={() => {
            setStatus("Archived");
            toaster("Message archived", {
              description: "Moved out of your inbox.",
              duration: settings.persistent ? Infinity : undefined,
              action: {
                label: "Undo",
                onAction: async (_event, details) => {
                  let canceled = false;
                  const allowed = onChange({
                    source: details.source,
                    cancel: () => {
                      canceled = true;
                    },
                  });
                  if (canceled || !allowed) {
                    return;
                  }
                  if (settings.slow) {
                    await wait(1200);
                  }
                  setStatus("In inbox");
                },
              },
            });
          }}
        >
          Archive message
        </Button>
      </div>
      <ToastRegion
        toaster={toaster}
        className={benchEdges}
        side={settings.top ? "top" : "bottom"}
        align={settings.end ? "end" : "center"}
      >
        {() => (
          <Toast>
            <div className="flex flex-col gap-1">
              <ToastTitle />
              <ToastDescription />
            </div>
            <ToastAction>{(state) => (state.pending ? "Restoring…" : "Undo")}</ToastAction>
          </Toast>
        )}
      </ToastRegion>
    </div>
  );
};

export { ToastBench };

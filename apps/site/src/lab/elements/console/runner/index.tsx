import { useMemo } from "react";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { RunnerProvider } from "@/lab/elements/console/runner/context";
import { Controls } from "@/lab/elements/console/runner/controls";
import { Editor } from "@/lab/elements/console/runner/editor";
import { Output } from "@/lab/elements/console/runner/output";
import { layoutStorage, readSavedLayout } from "@/lib/site/saved-layout";
import { useWide } from "@/lib/site/use-wide";

const stepsSize = 45;

const Runner = () => {
  const wide = useWide();
  const controller = useMemo(() => createResizableController(), []);
  const savedSteps = useMemo(
    () => readSavedLayout("lab-console", ["console-steps", "console-result"])?.[0],
    [],
  );
  return (
    <RunnerProvider>
      <div className="flex h-full flex-col">
        <Resizable
          orientation={wide ? "horizontal" : "vertical"}
          controller={controller}
          autoSaveId="lab-console"
          storage={layoutStorage}
          snapPoints={[25, 50, 75]}
          className="min-h-0 flex-1 rounded-none border-0 inset-ring-0 max-lg:flex-col! max-lg:*:data-[slot=resizable-handle]:h-px max-lg:*:data-[slot=resizable-handle]:w-full"
        >
          <ResizablePanel
            id="console-steps"
            defaultSize={savedSteps ?? stepsSize}
            minSize={wide ? "280px" : 20}
          >
            <Editor />
          </ResizablePanel>
          <ResizableHandle
            aria-label="Resize result"
            onReset={() => {
              controller.resize("console-steps", stepsSize);
            }}
          />
          <ResizablePanel
            id="console-result"
            minSize={wide ? "340px" : 20}
            className="overflow-hidden"
          >
            <Output />
          </ResizablePanel>
        </Resizable>
        <Controls />
      </div>
    </RunnerProvider>
  );
};

export { Runner };

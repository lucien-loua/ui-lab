import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";
import { Result } from "@/lab/result";
import type { BenchProps } from "@/lab/types";

const initial = [35, 65];

const ResizableBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [layout, setLayout] = useState(initial);
  return (
    <div className="flex w-96 flex-col gap-4 in-data-sized:w-full max-sm:w-72">
      <div className="h-40">
        <Resizable
          aria-label="Workspace"
          orientation={settings.vertical ? "vertical" : "horizontal"}
          disabled={settings.disabled}
          snapPoints={settings.snap ? [25, 50] : undefined}
          layout={layout}
          onLayoutChange={(next, details) => {
            if (onChange(details)) {
              setLayout(next);
            }
          }}
          data-agent-confirm={confirm}
        >
          <ResizablePanel
            id="files"
            // In pixels, so the button is never cut: its width side by side, its height stacked.
            minSize={settings.vertical ? "56px" : "112px"}
            maxSize={50}
            collapsible
          >
            <div className="p-3">
              <Button variant="outline" size="sm">
                New file
              </Button>
            </div>
          </ResizablePanel>
          <ResizableHandle grip aria-label="Resize files" disabled={settings.lockedHandle} />
          <ResizablePanel id="editor" minSize={30}>
            <p className="p-3 text-sm text-muted-foreground">Editor</p>
          </ResizablePanel>
        </Resizable>
      </div>
      <Result label="Layout" value={layout.map((size) => Math.round(size)).join(" / ")} />
    </div>
  );
};

export { initial, ResizableBench };

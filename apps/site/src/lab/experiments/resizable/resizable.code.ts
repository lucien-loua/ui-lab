import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const resizableCode = (settings: Settings) => {
  const root = [
    'aria-label="Workspace"',
    settings.vertical && 'orientation="vertical"',
    settings.disabled && "disabled",
    settings.snap && "snapPoints={[25, 50]}",
    "layout={layout}",
    "onLayoutChange={(next) => setLayout(next)}",
    settings.confirm && 'data-agent-confirm="Resizes the panels"',
  ].filter(Boolean);
  const wrapper = [
    'className="h-40 w-96"',
    settings.rtl && 'dir="rtl"',
    settings.secret && "data-agent-secret",
  ]
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Resizable, ResizableHandle, ResizablePanel } from "@/components/ui/resizable";

function Workspace() {
  const [layout, setLayout] = useState([35, 65]);
  return (
    <div ${wrapper}>
      <Resizable
${indent(root.join("\n"), 8)}
      >
        <ResizablePanel id="files" minSize="${settings.vertical ? "56px" : "112px"}" maxSize={50} collapsible>
          <div className="p-3">
            <Button variant="outline" size="sm">
              New file
            </Button>
          </div>
        </ResizablePanel>
        <ResizableHandle grip aria-label="Resize files"${settings.lockedHandle ? " disabled" : ""} />
        <ResizablePanel id="editor" minSize={30}>
          <p className="p-3 text-sm text-muted-foreground">Editor</p>
        </ResizablePanel>
      </Resizable>
    </div>
  );
}

export { Workspace };
`;
};

export { resizableCode };

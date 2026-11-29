import {
  createResizableController,
  Resizable as ResizablePrimitive,
  ResizablePanel as ResizablePanelPrimitive,
  ResizableHandle as ResizableHandlePrimitive,
} from "@ui-sdk/react/resizable";
import { scrubTo } from "@ui-sdk/core/number";
import { useImperativeHandle, useRef, useState } from "react";
import { cx } from "@/lib/cx";

const snapDistance = 3;
const settleTime = 200;

function Resizable({
  className,
  snapPoints,
  controller,
  onLayoutCommit,
  ref,
  ...props
}: React.ComponentProps<typeof ResizablePrimitive> & {
  // Where a dragged handle settles, in percent. For groups of two panels.
  snapPoints?: number[];
}) {
  const [own] = useState(createResizableController);
  const group = useRef<HTMLDivElement>(null);
  const resize = controller ?? own;
  useImperativeHandle(ref, () => group.current as HTMLDivElement, []);

  const settle = (layout: number[]) => {
    if (!snapPoints || layout.length !== 2) return;
    const { point } = scrubTo(layout[0], {
      min: 0,
      max: 100,
      step: 0.1,
      snap: { points: snapPoints, threshold: snapDistance },
    });
    const element = group.current;
    if (point === undefined || point === layout[0] || !element) return;
    // The transition exists only while settling, so a drag stays under the pointer.
    element.dataset.settling = "";
    requestAnimationFrame(() => resize.setLayout([point, 100 - point]));
    setTimeout(() => delete element.dataset.settling, settleTime * 2);
  };

  return (
    <ResizablePrimitive
      ref={group}
      controller={resize}
      className={cx(
        "size-full rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border motion-safe:data-settling:*:transition-[flex-basis,flex-grow] motion-safe:data-settling:*:duration-200",
        className,
      )}
      onLayoutCommit={(layout, details) => {
        onLayoutCommit?.(layout, details);
        if (details.reason === "drag") settle(layout);
      }}
      {...props}
    />
  );
}

function ResizablePanel({
  className,
  ...props
}: React.ComponentProps<typeof ResizablePanelPrimitive>) {
  return <ResizablePanelPrimitive className={cx("overflow-auto", className)} {...props} />;
}

function ResizableHandle({
  className,
  ...props
}: React.ComponentProps<typeof ResizableHandlePrimitive>) {
  return (
    <ResizableHandlePrimitive
      className={cx(
        "bg-border transition-colors data-dragging:bg-ring data-hovering:bg-ring data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export { Resizable, ResizablePanel, ResizableHandle, createResizableController };

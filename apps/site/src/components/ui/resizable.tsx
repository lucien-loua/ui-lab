import {
  createResizableController,
  Resizable as ResizablePrimitive,
  ResizablePanel as ResizablePanelPrimitive,
  ResizableHandle as ResizableHandlePrimitive,
} from "@ui-sdk/react/resizable";
import { cx } from "@/lib/cx";

function Resizable({ className, ...props }: React.ComponentProps<typeof ResizablePrimitive>) {
  return <ResizablePrimitive className={cx("size-full rounded-lg border", className)} {...props} />;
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
        "bg-border transition-colors data-dragging:bg-ring data-hovering:bg-ring data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

export { Resizable, ResizablePanel, ResizableHandle, createResizableController };

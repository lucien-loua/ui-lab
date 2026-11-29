import { createParts } from "@ui-sdk/react/primitive";
import { cn } from "cn";
import { dotField } from "@/components/home/dot-field";

const { Root, Canvas } = createParts(dotField, { root: "div", canvas: "canvas" });

const DotField = ({ className }: { className?: string }) => (
  <Root className={cn("pointer-events-none relative", className)}>
    <Canvas className="absolute inset-0 size-full text-foreground" />
  </Root>
);

export { DotField };

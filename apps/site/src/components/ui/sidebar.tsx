import { Hint } from "@/components/hint";
import { SidebarSimpleIcon } from "@phosphor-icons/react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useEffect, useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { headerAction } from "@/lib/header-action";
import { useWide } from "@/lib/use-wide";

// ui-sdk ships no sidebar: resizable columns on wide screens, its Drawer on narrow ones.
type Side = "left" | "right";

type SidebarState = {
  desktop: boolean;
  open: Record<Side, boolean>;
  drawer: Side | null;
  setDrawer: (side: Side | null) => void;
  toggle: (side: Side) => void;
};

const panelId = (side: Side) => `sidebar-${side}`;

const SidebarContext = createContext<SidebarState | null>(null);

function useSidebar() {
  const state = use(SidebarContext);
  if (!state) throw new Error("Sidebar parts need a SidebarProvider.");
  return state;
}

function SidebarProvider({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Resizable>, "controller">) {
  const desktop = useWide();
  const [controller] = useState(createResizableController);
  const [open, setOpen] = useState({ left: true, right: true });
  const [drawer, setDrawer] = useState<Side | null>(null);

  const read = () =>
    setOpen({
      left: !controller.isCollapsed(panelId("left")),
      right: !controller.isCollapsed(panelId("right")),
    });
  // A saved layout is restored without a change event.
  useEffect(() => {
    if (!desktop) return;
    const frame = requestAnimationFrame(read);
    return () => cancelAnimationFrame(frame);
  });

  const toggle = (side: Side) => {
    if (!desktop) setDrawer(side);
    else if (controller.isCollapsed(panelId(side))) controller.expand(panelId(side));
    else controller.collapse(panelId(side));
  };

  useShortcut("mod+b", () => toggle("left"), { description: "Toggle left sidebar" });
  useShortcut("mod+alt+b", () => toggle("right"), { description: "Toggle right sidebar" });

  return (
    <SidebarContext value={{ desktop, open, drawer, setDrawer, toggle }}>
      <Resizable
        controller={controller}
        autoSaveId="sidebar-columns"
        onLayoutCommit={read}
        data-slot="sidebar-provider"
        className={cn("h-svh rounded-none border-0", className as string)}
        {...props}
      />
    </SidebarContext>
  );
}

function Sidebar({
  side = "left",
  title,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"aside">, "ref"> & { side?: Side; title: string }) {
  const { desktop, drawer, setDrawer } = useSidebar();
  if (!desktop) {
    return (
      <Drawer
        side={side}
        open={drawer === side}
        onOpenChange={(next) => setDrawer(next ? side : null)}
      >
        <DrawerContent {...props} className="w-80 max-w-[85vw] gap-0 p-0">
          <DrawerTitle className="sr-only">{title}</DrawerTitle>
          {children}
        </DrawerContent>
      </Drawer>
    );
  }
  const handle = (
    <ResizableHandle
      aria-label={`Resize ${title.toLowerCase()}`}
      data-agent-hidden
      className="max-lg:hidden"
    />
  );
  return (
    <>
      {side === "right" && handle}
      {/* Hidden until wide, so server markup doesn't flash columns on a phone. */}
      <ResizablePanel
        id={panelId(side)}
        defaultSize={side === "left" ? "224px" : "360px"}
        minSize={side === "left" ? "176px" : "280px"}
        maxSize={side === "left" ? "400px" : "640px"}
        collapsible
        className="overflow-hidden max-lg:hidden"
      >
        <aside
          aria-label={title}
          data-slot="sidebar"
          className={cn("flex h-full flex-col bg-sidebar text-sidebar-foreground", className)}
          {...props}
        >
          {children}
        </aside>
      </ResizablePanel>
      {side === "left" && handle}
    </>
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      className={cn("flex h-14 shrink-0 items-center gap-2 border-b px-4", className)}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3", className)}
      {...props}
    />
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <ResizablePanel id="sidebar-inset" minSize="360px" className="overflow-hidden">
      <div
        data-slot="sidebar-inset"
        className={cn("flex h-full min-w-0 flex-col bg-background", className)}
        {...props}
      />
    </ResizablePanel>
  );
}

function SidebarTrigger({
  side = "left",
  label,
  ...props
}: React.ComponentProps<typeof Button> & { side?: Side; label: string }) {
  const { desktop, open, drawer, toggle } = useSidebar();
  return (
    <Hint label={label} shortcut={side === "left" ? "mod+b" : "mod+alt+b"}>
      <Button
        variant="ghost"
        size="icon"
        className={headerAction}
        aria-label={label}
        aria-expanded={desktop ? open[side] : drawer === side}
        aria-controls={desktop ? panelId(side) : undefined}
        onClick={() => toggle(side)}
        {...props}
      >
        <SidebarSimpleIcon
          aria-hidden
          className={side === "right" ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"}
        />
      </Button>
    </Hint>
  );
}

export { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger };

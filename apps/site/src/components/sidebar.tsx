import { cn } from "cn";
import { Hint } from "@/components/hint";
import { SidebarSimpleIcon } from "@phosphor-icons/react";
import { useShortcut } from "@ui-sdk/react/shortcuts";
import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { cx } from "@/lib/cx";
import { outsideTypeahead } from "@/lib/site/outside-typeahead";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { layoutStorage, readSavedLayout, useFirstSize } from "@/lib/site/saved-layout";
import { useWide } from "@/lib/site/use-wide";

type Side = "left" | "right";

interface SidebarState {
  desktop: boolean;
  saved: Partial<Record<Side, number>>;
  open: Record<Side, boolean>;
  drawer: Side | null;
  setDrawer: (side: Side | null) => void;
  toggle: (side: Side) => void;
  reset: (side: Side) => void;
}

const panelId = (side: Side) => `sidebar-${side}`;

const defaultSizes: Record<Side, `${number}px`> = { left: "224px", right: "360px" };

const columns = "sidebar-columns";
const bothSides: Side[] = ["left", "right"];

const readSaved = (sides: Side[]): Partial<Record<Side, number>> => {
  const panels = [
    ...(sides.includes("left") ? [panelId("left")] : []),
    "sidebar-inset",
    ...(sides.includes("right") ? [panelId("right")] : []),
  ];
  const layout = readSavedLayout(columns, panels);
  return {
    left: layout?.[panels.indexOf(panelId("left"))],
    right: layout?.[panels.indexOf(panelId("right"))],
  };
};

const SidebarContext = createContext<SidebarState | null>(null);

const useSidebar = () => {
  const state = use(SidebarContext);
  if (!state) {
    throw new Error("Sidebar parts need a SidebarProvider.");
  }
  return state;
};

const SidebarProvider = ({
  sides = bothSides,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Resizable>, "controller"> & { sides?: Side[] }) => {
  const desktop = useWide();
  const controller = useMemo(() => createResizableController(), []);
  const saved = useMemo(() => readSaved(sides), [sides]);
  const [open, setOpen] = useState({ left: saved.left !== 0, right: saved.right !== 0 });
  const [drawer, setDrawer] = useState<Side | null>(null);

  if (desktop && drawer !== null) {
    setDrawer(null);
  }

  const read = useCallback(() => {
    const left = !controller.isCollapsed(panelId("left"));
    const right = !controller.isCollapsed(panelId("right"));
    setOpen((shown) => (shown.left === left && shown.right === right ? shown : { left, right }));
  }, [controller]);
  useEffect(() => {
    const frame = desktop ? requestAnimationFrame(read) : undefined;
    return () => {
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
      }
    };
  }, [desktop, read]);

  const toggle = useCallback(
    (side: Side) => {
      if (!desktop) {
        setDrawer(side);
      } else if (controller.isCollapsed(panelId(side))) {
        controller.expand(panelId(side));
      } else {
        controller.collapse(panelId(side));
      }
    },
    [desktop, controller],
  );

  const reset = useCallback(
    (side: Side) => {
      controller.resize(panelId(side), defaultSizes[side]);
    },
    [controller],
  );

  useShortcut(
    "mod+b",
    () => {
      toggle("left");
    },
    { description: "Toggle left sidebar" },
  );
  useShortcut(
    "o",
    () => {
      toggle("right");
    },
    { description: "Toggle right sidebar", when: outsideTypeahead },
  );

  const value = useMemo(
    () => ({ desktop, saved, open, drawer, setDrawer, toggle, reset }),
    [desktop, saved, open, drawer, toggle, reset],
  );

  return (
    <SidebarContext value={value}>
      <Resizable
        controller={controller}
        autoSaveId={columns}
        storage={layoutStorage}
        onLayoutChange={read}
        onLayoutCommit={read}
        data-slot="sidebar-provider"
        className={cx("relative h-svh rounded-none border-0 inset-ring-0", className)}
        {...props}
      />
    </SidebarContext>
  );
};

const Sidebar = ({
  side = "left",
  title,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"aside">, "ref"> & { side?: Side; title: string }) => {
  const { desktop, saved, drawer, setDrawer, reset } = useSidebar();
  const firstSize = useFirstSize(saved[side], defaultSizes[side]);
  if (!desktop) {
    return (
      <Drawer
        side={side}
        open={drawer === side}
        onOpenChange={(next) => {
          setDrawer(next ? side : null);
        }}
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
      onReset={() => {
        reset(side);
      }}
      className="max-lg:hidden"
    />
  );
  return (
    <>
      {side === "right" && handle}
      <ResizablePanel
        id={panelId(side)}
        defaultSize={firstSize}
        minSize={side === "left" ? "200px" : "280px"}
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
};

const SidebarHeader = ({ className, ...props }: React.ComponentProps<"header">) => (
  <header
    data-slot="sidebar-header"
    className={cn(
      "flex h-14 shrink-0 items-center gap-2 border-b px-4 in-data-[slot=sidebar-inset]:bg-sidebar in-data-[slot=sidebar-inset]:text-sidebar-foreground",
      className,
    )}
    {...props}
  />
);

const SidebarContent = ({ className, children, ...props }: React.ComponentProps<"div">) => (
  <ScrollArea data-slot="sidebar-content" className="min-h-0 flex-1" {...props}>
    <ScrollAreaViewport>
      <ScrollAreaContent className={cn("flex flex-col gap-4 p-3", className)}>
        {children}
      </ScrollAreaContent>
    </ScrollAreaViewport>
    <ScrollAreaScrollbar orientation="vertical">
      <ScrollAreaThumb />
    </ScrollAreaScrollbar>
  </ScrollArea>
);

const SidebarInset = ({ className, ...props }: React.ComponentProps<"div">) => (
  <ResizablePanel id="sidebar-inset" minSize="360px" className="overflow-hidden">
    <div
      data-slot="sidebar-inset"
      className={cn("flex h-full min-w-0 flex-col bg-background", className)}
      {...props}
    />
  </ResizablePanel>
);

const SidebarTrigger = ({
  side = "left",
  label,
  ...props
}: React.ComponentProps<typeof Button> & { side?: Side; label: string }) => {
  const { desktop, open, drawer, toggle } = useSidebar();
  return (
    <Hint label={label} shortcut={side === "left" ? "mod+b" : "o"}>
      <Button
        variant="outline"
        size="icon"
        aria-label={label}
        aria-expanded={desktop ? open[side] : drawer === side}
        aria-controls={desktop ? panelId(side) : undefined}
        onClick={() => {
          toggle(side);
        }}
        {...props}
      >
        <SidebarSimpleIcon
          aria-hidden
          className={side === "right" ? "-scale-x-100 rtl:scale-x-100" : "rtl:-scale-x-100"}
        />
      </Button>
    </Hint>
  );
};

export { Sidebar, SidebarContent, SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger };

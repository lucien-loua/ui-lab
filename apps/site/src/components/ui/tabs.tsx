import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsIndicator as TabsIndicatorPrimitive,
  TabsTab as TabsTabPrimitive,
  TabsTabIcon as TabsTabIconPrimitive,
  TabsPanel as TabsPanelPrimitive,
} from "@ui-sdk/react/tabs";
import { cx } from "@/lib/cx";

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive>) {
  return (
    <TabsPrimitive
      className={cx("flex flex-col gap-2 data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  );
}

// The list draws the indicator itself: without it, the selected tab has no background.
function TabsList({
  className,
  children,
  ...props
}: React.ComponentProps<typeof TabsListPrimitive>) {
  return (
    <TabsListPrimitive
      className={cx(
        "relative isolate inline-flex h-8 w-fit items-center rounded-lg bg-muted p-[3px] text-muted-foreground data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      {typeof children === "function" ? (
        children
      ) : (
        <>
          <TabsIndicator />
          {children}
        </>
      )}
    </TabsListPrimitive>
  );
}

function TabsIndicator({
  className,
  ...props
}: React.ComponentProps<typeof TabsIndicatorPrimitive>) {
  return (
    <TabsIndicatorPrimitive
      className={cx(
        "absolute top-(--active-tab-top) left-(--active-tab-left) -z-10 h-(--active-tab-height) w-(--active-tab-width) rounded-md bg-background shadow-sm transition-[top,left,width,height] duration-200 data-[activation-direction=none]:transition-none dark:bg-input/50",
        className,
      )}
      {...props}
    />
  );
}

function TabsTab({ className, ...props }: React.ComponentProps<typeof TabsTabPrimitive>) {
  return (
    <TabsTabPrimitive
      className={cx(
        "inline-flex h-full items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap hover:text-foreground data-selected:text-foreground data-[orientation=vertical]:w-full outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TabsTabIcon({ className, ...props }: React.ComponentProps<typeof TabsTabIconPrimitive>) {
  return <TabsTabIconPrimitive className={cx("", className)} {...props} />;
}

function TabsPanel({ className, ...props }: React.ComponentProps<typeof TabsPanelPrimitive>) {
  return <TabsPanelPrimitive className={cx("flex-1 text-sm outline-none", className)} {...props} />;
}

export { Tabs, TabsList, TabsTab, TabsTabIcon, TabsPanel };

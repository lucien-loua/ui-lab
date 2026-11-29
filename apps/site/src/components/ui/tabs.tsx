import {
  Tabs as TabsPrimitive,
  TabsList as TabsListPrimitive,
  TabsIndicator as TabsIndicatorPrimitive,
  TabsTab as TabsTabPrimitive,
  TabsTabIcon as TabsTabIconPrimitive,
  TabsPanel as TabsPanelPrimitive,
} from "@ui-sdk/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cx } from "@/lib/cx";

function Tabs({ className, ...props }: React.ComponentProps<typeof TabsPrimitive>) {
  return (
    <TabsPrimitive
      className={cx("flex flex-col gap-2 data-[orientation=vertical]:flex-row", className)}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "relative isolate inline-flex w-fit items-center rounded-lg bg-muted p-[3px] text-foreground/60 data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col",
  {
    defaultVariants: { size: "default" },
    variants: {
      size: { default: "h-8", sm: "h-7" },
    },
  },
);

// The list draws the indicator itself: without it, the selected tab has no background.
function TabsList({
  className,
  children,
  size = "default",
  ...props
}: React.ComponentProps<typeof TabsListPrimitive> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsListPrimitive
      data-size={size}
      className={cx(tabsListVariants({ size }), className)}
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
        "absolute top-(--active-tab-top) left-(--active-tab-left) -z-10 h-(--active-tab-height) w-(--active-tab-width) rounded-[calc(var(--radius)-3px)] border-b-2 border-foreground bg-background shadow-sm ring-1 ring-foreground/5 transition-[top,left,width,height] duration-200 ease-out data-[activation-direction=none]:transition-none motion-reduce:transition-none dark:bg-input dark:ring-foreground/10",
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
        "inline-flex h-full items-center justify-center gap-1.5 rounded-[calc(var(--radius)-3px)] px-2 py-0.5 text-sm in-data-[size=sm]:text-xs font-medium whitespace-nowrap hover:text-foreground data-selected:text-foreground data-[orientation=vertical]:w-full outline-none transition-colors border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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

export { Tabs, TabsList, TabsTab, TabsTabIcon, TabsPanel, tabsListVariants };

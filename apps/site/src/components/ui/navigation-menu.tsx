import { CaretDownIcon } from "@phosphor-icons/react";
import {
  NavigationMenu as NavigationMenuPrimitive,
  NavigationMenuList as NavigationMenuListPrimitive,
  NavigationMenuItem as NavigationMenuItemPrimitive,
  NavigationMenuTrigger as NavigationMenuTriggerPrimitive,
  NavigationMenuContent as NavigationMenuContentPrimitive,
  NavigationMenuLink as NavigationMenuLinkPrimitive,
  NavigationMenuLinkIcon as NavigationMenuLinkIconPrimitive,
  NavigationMenuViewport as NavigationMenuViewportPrimitive,
  NavigationMenuIndicator as NavigationMenuIndicatorPrimitive,
} from "@ui-sdk/react/navigation-menu";
import { cx } from "@/lib/cx";

const NavigationMenu = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuPrimitive>) => (
  <NavigationMenuPrimitive className={cx("relative flex w-fit", className)} {...props} />
);

const NavigationMenuList = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuListPrimitive>) => (
  <NavigationMenuListPrimitive className={cx("flex items-center gap-1", className)} {...props} />
);

const NavigationMenuItem = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuItemPrimitive>) => (
  <NavigationMenuItemPrimitive className={cx("", className)} {...props} />
);

const NavigationMenuTrigger = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof NavigationMenuTriggerPrimitive>) => (
  <NavigationMenuTriggerPrimitive
    className={cx(
      "group/nav-trigger inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-medium hover:bg-muted data-open:bg-muted outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  >
    {typeof children === "function" ? (
      children
    ) : (
      <>
        {children}
        <CaretDownIcon
          aria-hidden
          className="size-3 transition-transform group-data-open/nav-trigger:rotate-180"
        />
      </>
    )}
  </NavigationMenuTriggerPrimitive>
);

const NavigationMenuContent = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuContentPrimitive>) => (
  <NavigationMenuContentPrimitive
    className={cx(
      "absolute inset-s-0 top-0 max-h-(--available-height) w-max overflow-y-auto p-1 transition-[opacity,translate] duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0",
      className,
    )}
    {...props}
  />
);

const NavigationMenuLink = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuLinkPrimitive>) => (
  <NavigationMenuLinkPrimitive
    className={cx(
      "flex items-center gap-2 rounded-md p-2 text-sm hover:bg-muted data-highlighted:bg-muted outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const NavigationMenuLinkIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuLinkIconPrimitive>) => (
  <NavigationMenuLinkIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const NavigationMenuViewport = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuViewportPrimitive>) => (
  <NavigationMenuViewportPrimitive
    className={cx(
      "h-(--viewport-height) w-(--viewport-width) overflow-hidden rounded-lg border-0 inset-ring-0 bg-popover text-sm text-popover-foreground shadow-md ring-1 ring-foreground/5 dark:ring-foreground/10 outline-none transition-[width,height,opacity] duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0",
      className,
    )}
    {...props}
  />
);

const NavigationMenuIndicator = ({
  className,
  ...props
}: React.ComponentProps<typeof NavigationMenuIndicatorPrimitive>) => (
  <NavigationMenuIndicatorPrimitive
    className={cx(
      "absolute bottom-(--active-item-bottom) left-(--active-item-left) h-0.5 w-(--active-item-width) bg-primary opacity-0 data-visible:opacity-100",
      className,
    )}
    {...props}
  />
);

export {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuViewport,
  NavigationMenuIndicator,
};

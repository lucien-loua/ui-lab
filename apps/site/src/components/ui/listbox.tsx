import { CheckIcon } from "@phosphor-icons/react";
import {
  ListboxItems as ListboxItemsPrimitive,
  Listbox as ListboxPrimitive,
  ListboxItem as ListboxItemPrimitive,
  ListboxItemIndicator as ListboxItemIndicatorPrimitive,
  ListboxItemIcon as ListboxItemIconPrimitive,
  ListboxGroup as ListboxGroupPrimitive,
  ListboxGroupLabel as ListboxGroupLabelPrimitive,
  ListboxSeparator as ListboxSeparatorPrimitive,
} from "@ui-sdk/react/listbox";
import type { ListboxProps } from "@ui-sdk/react/listbox";
import { cx } from "@/lib/cx";

const ListboxItem = ({
  className,
  ...props
}: React.ComponentProps<typeof ListboxItemPrimitive>) => (
  <ListboxItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md border border-transparent inset-ring inset-ring-transparent bg-clip-padding px-1.25 py-0.75 text-sm outline-none select-none focus-visible:inset-ring-foreground/50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
      className,
    )}
    {...props}
  />
);

const ListboxItemIndicator = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ListboxItemIndicatorPrimitive>) => (
  <ListboxItemIndicatorPrimitive
    className={cx("absolute inset-e-2 flex size-4 items-center justify-center", className)}
    {...props}
  >
    {children ?? <CheckIcon aria-hidden />}
  </ListboxItemIndicatorPrimitive>
);

const ListboxItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof ListboxItemIconPrimitive>) => (
  <ListboxItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const ListboxGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof ListboxGroupPrimitive>) => (
  <ListboxGroupPrimitive className={cx("", className)} {...props} />
);

const ListboxGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof ListboxGroupLabelPrimitive>) => (
  <ListboxGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const ListboxSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof ListboxSeparatorPrimitive>) => (
  <ListboxSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
);

const Listbox = <T = string, Multiple extends boolean | undefined = false>(
  props: ListboxProps<T, Multiple>,
) => (
  <ListboxPrimitive<T, Multiple>
    {...props}
    className={cx(
      "flex max-h-72 w-full flex-col overflow-y-auto rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border p-1 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      props.className,
    )}
  />
);

const ListboxItems = (props: React.ComponentProps<typeof ListboxItemsPrimitive>) => (
  <ListboxItemsPrimitive {...props} />
);

export {
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
  ListboxItemIcon,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxSeparator,
  ListboxItems,
};

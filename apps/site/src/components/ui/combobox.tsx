import { cn } from "cn";
import { CheckIcon, XIcon } from "@phosphor-icons/react";
import {
  ComboboxContent as ComboboxContentPrimitive,
  Combobox as ComboboxPrimitive,
  ComboboxItems as ComboboxItemsPrimitive,
  ComboboxValue as ComboboxValuePrimitive,
  ComboboxLabel as ComboboxLabelPrimitive,
  ComboboxInput as ComboboxInputPrimitive,
  ComboboxTrigger as ComboboxTriggerPrimitive,
  ComboboxValueIcon as ComboboxValueIconPrimitive,
  ComboboxClear as ComboboxClearPrimitive,
  ComboboxChips as ComboboxChipsPrimitive,
  ComboboxChip as ComboboxChipPrimitive,
  ComboboxChipRemove as ComboboxChipRemovePrimitive,
  ComboboxChipsOverflow as ComboboxChipsOverflowPrimitive,
  ComboboxArrow as ComboboxArrowPrimitive,
  ComboboxList as ComboboxListPrimitive,
  ComboboxItem as ComboboxItemPrimitive,
  ComboboxItemIndicator as ComboboxItemIndicatorPrimitive,
  ComboboxItemIcon as ComboboxItemIconPrimitive,
  ComboboxItemText as ComboboxItemTextPrimitive,
  ComboboxSelectAll as ComboboxSelectAllPrimitive,
  ComboboxCreate as ComboboxCreatePrimitive,
  ComboboxGroup as ComboboxGroupPrimitive,
  ComboboxGroupLabel as ComboboxGroupLabelPrimitive,
  ComboboxSeparator as ComboboxSeparatorPrimitive,
  ComboboxEmpty as ComboboxEmptyPrimitive,
  ComboboxStatus as ComboboxStatusPrimitive,
} from "@ui-sdk/react/combobox";
import { cx } from "@/lib/cx";

const ComboboxLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxLabelPrimitive>) => (
  <ComboboxLabelPrimitive
    className={cx(
      "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const ComboboxInput = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxInputPrimitive>) => (
  <ComboboxInputPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 in-data-[slot=combobox-field]:h-7 in-data-[slot=combobox-field]:mt-px in-data-[slot=combobox-field]:flex-1 in-data-[slot=combobox-field]:border-0 in-data-[slot=combobox-field]:inset-ring-0 in-data-[slot=combobox-field]:bg-transparent in-data-[slot=combobox-field]:px-1.5 in-data-[slot=combobox-field]:ring-0 in-data-[slot=combobox-field]:dark:bg-transparent in-data-[slot=combobox-field]:focus-visible:ring-0",
      className,
    )}
    {...props}
  />
);

const ComboboxTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxTriggerPrimitive>) => (
  <ComboboxTriggerPrimitive
    className={
      props.render
        ? className
        : cx(
            "in-data-[slot=combobox-field]:mt-0.75 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
            className,
          )
    }
    {...props}
  />
);

const ComboboxValueIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxValueIconPrimitive>) => (
  <ComboboxValueIconPrimitive className={cx("", className)} {...props} />
);

const ComboboxClear = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxClearPrimitive>) => (
  <ComboboxClearPrimitive
    className={cx(
      "in-data-[slot=combobox-field]:mt-0.75 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
      className,
    )}
    {...props}
  />
);

const ComboboxChips = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipsPrimitive>) => (
  <ComboboxChipsPrimitive
    className={cx(
      "flex min-h-8 w-full flex-wrap items-center gap-1 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent px-1 py-0.5 text-sm focus-within:inset-ring-foreground/50 focus-within:ring-3 focus-within:ring-ring/50 [&_input]:h-6 [&_input]:w-auto [&_input]:flex-1 [&_input]:min-w-24 [&_input]:border-0 [&_input]:inset-ring-0 [&_input]:bg-transparent [&_input]:ring-0 in-data-[slot=combobox-field]:min-h-0 in-data-[slot=combobox-field]:min-w-0 in-data-[slot=combobox-field]:flex-1 in-data-[slot=combobox-field]:bg-transparent in-data-[slot=combobox-field]:border-0 in-data-[slot=combobox-field]:inset-ring-0 in-data-[slot=combobox-field]:px-0 in-data-[slot=combobox-field]:py-0.75 in-data-[slot=combobox-field]:[&_input]:h-6! in-data-[slot=combobox-field]:[&_input]:mt-0! in-data-[slot=combobox-field]:ring-0 in-data-[slot=combobox-field]:focus-within:ring-0 bg-input/50",
      className,
    )}
    {...props}
  />
);

const ComboboxChip = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipPrimitive>) => (
  <ComboboxChipPrimitive
    className={cx(
      "flex h-6 items-center gap-1 rounded-sm bg-background ps-2 pe-0.5 text-xs font-medium ring-1 ring-foreground/10 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
      className,
    )}
    {...props}
  />
);

const ComboboxChipRemove = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxChipRemovePrimitive>) => (
  <ComboboxChipRemovePrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 size-6",
      className,
    )}
    {...props}
  >
    {children ?? <XIcon aria-hidden />}
  </ComboboxChipRemovePrimitive>
);

const ComboboxChipsOverflow = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipsOverflowPrimitive>) => (
  <ComboboxChipsOverflowPrimitive
    className={cx("text-xs text-muted-foreground", className)}
    {...props}
  />
);

const ComboboxArrow = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxArrowPrimitive>) => (
  <ComboboxArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
);

const ComboboxList = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxListPrimitive>) => (
  <ComboboxListPrimitive className={cx("flex flex-col", className)} {...props} />
);

const ComboboxItem = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemPrimitive>) => (
  <ComboboxItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
      className,
    )}
    {...props}
  />
);

const ComboboxItemIndicator = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxItemIndicatorPrimitive>) => (
  <ComboboxItemIndicatorPrimitive
    className={cx("absolute inset-e-2 flex size-4 items-center justify-center", className)}
    {...props}
  >
    {children ?? <CheckIcon aria-hidden />}
  </ComboboxItemIndicatorPrimitive>
);

const ComboboxItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemIconPrimitive>) => (
  <ComboboxItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const ComboboxItemText = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemTextPrimitive>) => (
  <ComboboxItemTextPrimitive className={cx("truncate", className)} {...props} />
);

const ComboboxSelectAll = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSelectAllPrimitive>) => (
  <ComboboxSelectAllPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
      className,
    )}
    {...props}
  />
);

const ComboboxCreate = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxCreatePrimitive>) => (
  <ComboboxCreatePrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const ComboboxGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroupPrimitive>) => (
  <ComboboxGroupPrimitive className={cx("", className)} {...props} />
);

const ComboboxGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroupLabelPrimitive>) => (
  <ComboboxGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const ComboboxSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSeparatorPrimitive>) => (
  <ComboboxSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
);

const ComboboxEmpty = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxEmptyPrimitive>) => (
  <ComboboxEmptyPrimitive
    className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const ComboboxStatus = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxStatusPrimitive>) => (
  <ComboboxStatusPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const Combobox = <T = string, Multiple extends boolean | undefined = false>(
  props: React.ComponentProps<typeof ComboboxPrimitive<T, Multiple>>,
) => <ComboboxPrimitive<T, Multiple> presentation="auto" {...props} />;

const ComboboxItems = (props: React.ComponentProps<typeof ComboboxItemsPrimitive>) => (
  <ComboboxItemsPrimitive {...props} />
);

const ComboboxValue = (props: React.ComponentProps<typeof ComboboxValuePrimitive>) => (
  <ComboboxValuePrimitive {...props} />
);

const ComboboxContent = ({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxContentPrimitive>) => (
  <ComboboxContentPrimitive
    className={cx(
      "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto scrollbar-none overscroll-contain p-1 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:mx-auto data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:h-[min(24rem,var(--available-height))]",
      className,
    )}
    {...props}
  />
);

// One field: it draws the border and focus ring, with the clear and open buttons inside.
// Pass it to ComboboxContent as `anchor`, so the list takes its width.
const ComboboxField = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div
    data-slot="combobox-field"
    className={cn(
      "flex min-h-8 w-full items-start gap-0.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-0.75 transition-colors has-[input:focus-visible]:inset-ring-foreground/50 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 has-[input[aria-invalid=true]]:inset-ring-destructive has-[input:disabled]:opacity-50",
      className,
    )}
    {...props}
  />
);

export {
  ComboboxLabel,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxValueIcon,
  ComboboxClear,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChipsOverflow,
  ComboboxArrow,
  ComboboxList,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxItemIcon,
  ComboboxItemText,
  ComboboxSelectAll,
  ComboboxCreate,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxSeparator,
  ComboboxEmpty,
  ComboboxStatus,
  ComboboxContent,
  Combobox,
  ComboboxItems,
  ComboboxValue,
  ComboboxField,
};

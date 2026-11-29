import {
  AutocompleteContent as AutocompleteContentPrimitive,
  Autocomplete as AutocompletePrimitive,
  AutocompleteItems as AutocompleteItemsPrimitive,
  AutocompleteLabel as AutocompleteLabelPrimitive,
  AutocompleteInput as AutocompleteInputPrimitive,
  AutocompleteTrigger as AutocompleteTriggerPrimitive,
  AutocompleteClear as AutocompleteClearPrimitive,
  AutocompleteArrow as AutocompleteArrowPrimitive,
  AutocompleteList as AutocompleteListPrimitive,
  AutocompleteItem as AutocompleteItemPrimitive,
  AutocompleteItemIcon as AutocompleteItemIconPrimitive,
  AutocompleteItemText as AutocompleteItemTextPrimitive,
  AutocompleteGroup as AutocompleteGroupPrimitive,
  AutocompleteGroupLabel as AutocompleteGroupLabelPrimitive,
  AutocompleteSeparator as AutocompleteSeparatorPrimitive,
  AutocompleteEmpty as AutocompleteEmptyPrimitive,
  AutocompleteStatus as AutocompleteStatusPrimitive,
} from "@ui-sdk/react/autocomplete";
import { cx } from "@/lib/cx";

const AutocompleteLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteLabelPrimitive>) => (
  <AutocompleteLabelPrimitive
    className={cx(
      "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const AutocompleteInput = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteInputPrimitive>) => (
  <AutocompleteInputPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const AutocompleteTrigger = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteTriggerPrimitive>) => (
  <AutocompleteTriggerPrimitive
    className={cx(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const AutocompleteClear = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteClearPrimitive>) => (
  <AutocompleteClearPrimitive
    className={cx(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const AutocompleteArrow = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteArrowPrimitive>) => (
  <AutocompleteArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
);

const AutocompleteList = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteListPrimitive>) => (
  <AutocompleteListPrimitive className={cx("flex flex-col", className)} {...props} />
);

const AutocompleteItem = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemPrimitive>) => (
  <AutocompleteItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const AutocompleteItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemIconPrimitive>) => (
  <AutocompleteItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const AutocompleteItemText = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteItemTextPrimitive>) => (
  <AutocompleteItemTextPrimitive className={cx("truncate", className)} {...props} />
);

const AutocompleteGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupPrimitive>) => (
  <AutocompleteGroupPrimitive className={cx("", className)} {...props} />
);

const AutocompleteGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteGroupLabelPrimitive>) => (
  <AutocompleteGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const AutocompleteSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteSeparatorPrimitive>) => (
  <AutocompleteSeparatorPrimitive
    className={cx("-mx-1 my-1 h-px bg-border", className)}
    {...props}
  />
);

const AutocompleteEmpty = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteEmptyPrimitive>) => (
  <AutocompleteEmptyPrimitive
    className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const AutocompleteStatus = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteStatusPrimitive>) => (
  <AutocompleteStatusPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const Autocomplete = (props: React.ComponentProps<typeof AutocompletePrimitive>) => (
  <AutocompletePrimitive {...props} />
);

const AutocompleteItems = (props: React.ComponentProps<typeof AutocompleteItemsPrimitive>) => (
  <AutocompleteItemsPrimitive {...props} />
);

const AutocompleteContent = ({
  className,
  ...props
}: React.ComponentProps<typeof AutocompleteContentPrimitive>) => (
  <AutocompleteContentPrimitive
    className={cx(
      "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto scrollbar-none p-1",
      className,
    )}
    {...props}
  />
);

export {
  AutocompleteLabel,
  AutocompleteInput,
  AutocompleteTrigger,
  AutocompleteClear,
  AutocompleteArrow,
  AutocompleteList,
  AutocompleteItem,
  AutocompleteItemIcon,
  AutocompleteItemText,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteSeparator,
  AutocompleteEmpty,
  AutocompleteStatus,
  AutocompleteContent,
  Autocomplete,
  AutocompleteItems,
};

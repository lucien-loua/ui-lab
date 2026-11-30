import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import {
  SelectContent as SelectContentPrimitive,
  Select as SelectPrimitive,
  SelectItems as SelectItemsPrimitive,
  SelectLabel as SelectLabelPrimitive,
  SelectTrigger as SelectTriggerPrimitive,
  SelectValue as SelectValuePrimitive,
  SelectValueIcon as SelectValueIconPrimitive,
  SelectClear as SelectClearPrimitive,
  SelectArrow as SelectArrowPrimitive,
  SelectInput as SelectInputPrimitive,
  SelectList as SelectListPrimitive,
  SelectItem as SelectItemPrimitive,
  SelectItemIndicator as SelectItemIndicatorPrimitive,
  SelectItemIcon as SelectItemIconPrimitive,
  SelectItemText as SelectItemTextPrimitive,
  SelectSelectAll as SelectSelectAllPrimitive,
  SelectGroup as SelectGroupPrimitive,
  SelectGroupLabel as SelectGroupLabelPrimitive,
  SelectSeparator as SelectSeparatorPrimitive,
  SelectEmpty as SelectEmptyPrimitive,
  SelectStatus as SelectStatusPrimitive,
} from "@ui-sdk/react/select";
import { cx } from "@/lib/cx";

const SelectLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectLabelPrimitive>) => (
  <SelectLabelPrimitive
    className={cx(
      "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const SelectTrigger = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectTriggerPrimitive>) => (
  <SelectTriggerPrimitive
    className={
      props.render
        ? className
        : cx(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 text-sm transition-[color,background-color,border-color,box-shadow,opacity,translate,scale] select-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-fit min-w-36 justify-between font-normal data-placeholder:text-foreground/60",
            className,
          )
    }
    {...props}
  >
    {typeof children === "function" ? (
      children
    ) : (
      <>
        {children}
        <CaretDownIcon aria-hidden className="text-muted-foreground" />
      </>
    )}
  </SelectTriggerPrimitive>
);

const SelectValue = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectValuePrimitive>) => (
  <SelectValuePrimitive className={cx("truncate", className)} {...props} />
);

const SelectValueIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectValueIconPrimitive>) => (
  <SelectValueIconPrimitive className={cx("", className)} {...props} />
);

const SelectClear = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectClearPrimitive>) => (
  <SelectClearPrimitive
    className={cx(
      "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      className,
    )}
    {...props}
  />
);

const SelectArrow = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectArrowPrimitive>) => (
  <SelectArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
);

const SelectInput = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectInputPrimitive>) => (
  <SelectInputPrimitive
    className={cx(
      "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
      className,
    )}
    {...props}
  />
);

const SelectList = ({ className, ...props }: React.ComponentProps<typeof SelectListPrimitive>) => (
  <SelectListPrimitive className={cx("flex flex-col", className)} {...props} />
);

const SelectItem = ({ className, ...props }: React.ComponentProps<typeof SelectItemPrimitive>) => (
  <SelectItemPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
      className,
    )}
    {...props}
  />
);

const SelectItemIndicator = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectItemIndicatorPrimitive>) => (
  <SelectItemIndicatorPrimitive
    className={cx("absolute inset-e-2 flex size-4 items-center justify-center", className)}
    {...props}
  >
    {children ?? <CheckIcon aria-hidden />}
  </SelectItemIndicatorPrimitive>
);

const SelectItemIcon = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemIconPrimitive>) => (
  <SelectItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
);

const SelectItemText = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemTextPrimitive>) => (
  <SelectItemTextPrimitive className={cx("truncate", className)} {...props} />
);

const SelectSelectAll = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectSelectAllPrimitive>) => (
  <SelectSelectAllPrimitive
    className={cx(
      "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
      className,
    )}
    {...props}
  />
);

const SelectGroup = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupPrimitive>) => (
  <SelectGroupPrimitive className={cx("", className)} {...props} />
);

const SelectGroupLabel = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabelPrimitive>) => (
  <SelectGroupLabelPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
);

const SelectSeparator = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparatorPrimitive>) => (
  <SelectSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
);

const SelectEmpty = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectEmptyPrimitive>) => (
  <SelectEmptyPrimitive
    className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const SelectStatus = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectStatusPrimitive>) => (
  <SelectStatusPrimitive
    className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden", className)}
    {...props}
  />
);

const Select = <T = string, Multiple extends boolean | undefined = false>(
  props: React.ComponentProps<typeof SelectPrimitive<T, Multiple>>,
) => <SelectPrimitive<T, Multiple> presentation="auto" {...props} />;

const SelectItems = (props: React.ComponentProps<typeof SelectItemsPrimitive>) => (
  <SelectItemsPrimitive {...props} />
);

const SelectContent = ({
  className,
  ...props
}: React.ComponentProps<typeof SelectContentPrimitive>) => (
  <SelectContentPrimitive
    className={cx(
      "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto scrollbar-none overscroll-contain p-1 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:mx-auto data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))]",
      className,
    )}
    {...props}
  />
);

export {
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SelectValueIcon,
  SelectClear,
  SelectArrow,
  SelectInput,
  SelectList,
  SelectItem,
  SelectItemIndicator,
  SelectItemIcon,
  SelectItemText,
  SelectSelectAll,
  SelectGroup,
  SelectGroupLabel,
  SelectSeparator,
  SelectEmpty,
  SelectStatus,
  SelectContent,
  Select,
  SelectItems,
};

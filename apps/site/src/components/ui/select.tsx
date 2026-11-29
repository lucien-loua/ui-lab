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

function SelectLabel({ className, ...props }: React.ComponentProps<typeof SelectLabelPrimitive>) {
  return (
    <SelectLabelPrimitive
      className={cx(
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function SelectTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectTriggerPrimitive>) {
  return (
    <SelectTriggerPrimitive
      className={
        props.render
          ? className
          : cx(
              "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 text-sm transition-[color,background-color,border-color,box-shadow,opacity,translate,scale] select-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 w-fit min-w-36 justify-between font-normal data-placeholder:text-foreground/60",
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
}

function SelectValue({ className, ...props }: React.ComponentProps<typeof SelectValuePrimitive>) {
  return <SelectValuePrimitive className={cx("truncate", className)} {...props} />;
}

function SelectValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectValueIconPrimitive>) {
  return <SelectValueIconPrimitive className={cx("", className)} {...props} />;
}

function SelectClear({ className, ...props }: React.ComponentProps<typeof SelectClearPrimitive>) {
  return (
    <SelectClearPrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function SelectArrow({ className, ...props }: React.ComponentProps<typeof SelectArrowPrimitive>) {
  return (
    <SelectArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
  );
}

function SelectInput({ className, ...props }: React.ComponentProps<typeof SelectInputPrimitive>) {
  return (
    <SelectInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function SelectList({ className, ...props }: React.ComponentProps<typeof SelectListPrimitive>) {
  return <SelectListPrimitive className={cx("flex flex-col", className)} {...props} />;
}

function SelectItem({ className, ...props }: React.ComponentProps<typeof SelectItemPrimitive>) {
  return (
    <SelectItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function SelectItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectItemIndicatorPrimitive>) {
  return (
    <SelectItemIndicatorPrimitive
      className={cx("absolute end-2 flex size-4 items-center justify-center", className)}
      {...props}
    >
      {children ?? <CheckIcon aria-hidden />}
    </SelectItemIndicatorPrimitive>
  );
}

function SelectItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemIconPrimitive>) {
  return <SelectItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />;
}

function SelectItemText({
  className,
  ...props
}: React.ComponentProps<typeof SelectItemTextPrimitive>) {
  return <SelectItemTextPrimitive className={cx("truncate", className)} {...props} />;
}

function SelectSelectAll({
  className,
  ...props
}: React.ComponentProps<typeof SelectSelectAllPrimitive>) {
  return (
    <SelectSelectAllPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function SelectGroup({ className, ...props }: React.ComponentProps<typeof SelectGroupPrimitive>) {
  return <SelectGroupPrimitive className={cx("", className)} {...props} />;
}

function SelectGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectGroupLabelPrimitive>) {
  return (
    <SelectGroupLabelPrimitive
      className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function SelectSeparator({
  className,
  ...props
}: React.ComponentProps<typeof SelectSeparatorPrimitive>) {
  return (
    <SelectSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
  );
}

function SelectEmpty({ className, ...props }: React.ComponentProps<typeof SelectEmptyPrimitive>) {
  return (
    <SelectEmptyPrimitive
      className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

function SelectStatus({ className, ...props }: React.ComponentProps<typeof SelectStatusPrimitive>) {
  return (
    <SelectStatusPrimitive
      className={cx(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

// "auto" throws where `matchMedia` is missing, as in jsdom: vercel-labs/ui#1541.
const Select = ((props: React.ComponentProps<typeof SelectPrimitive>) => (
  <SelectPrimitive
    presentation={typeof matchMedia === "function" ? "auto" : undefined}
    {...props}
  />
)) as typeof SelectPrimitive;

function SelectItems(props: React.ComponentProps<typeof SelectItemsPrimitive>) {
  return <SelectItemsPrimitive {...props} />;
}

function SelectContent({
  className,
  ...props
}: React.ComponentProps<typeof SelectContentPrimitive>) {
  return (
    <SelectContentPrimitive
      className={cx(
        "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto scrollbar-none overscroll-contain p-1 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:mx-auto data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))]",
        className,
      )}
      {...props}
    />
  );
}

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

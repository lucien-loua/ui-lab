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

function ComboboxLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxLabelPrimitive>) {
  return (
    <ComboboxLabelPrimitive
      className={cx(
        "flex items-center gap-2 text-sm leading-none font-medium select-none data-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxInput({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxInputPrimitive>) {
  return (
    <ComboboxInputPrimitive
      className={cx(
        "h-8 w-full min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 in-data-[slot=combobox-field]:h-7 in-data-[slot=combobox-field]:mt-px in-data-[slot=combobox-field]:flex-1 in-data-[slot=combobox-field]:border-0 in-data-[slot=combobox-field]:inset-ring-0 in-data-[slot=combobox-field]:bg-transparent in-data-[slot=combobox-field]:px-1.5 in-data-[slot=combobox-field]:ring-0 in-data-[slot=combobox-field]:dark:bg-transparent in-data-[slot=combobox-field]:focus-visible:ring-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxTrigger({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxTriggerPrimitive>) {
  return (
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
}

function ComboboxValueIcon({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxValueIconPrimitive>) {
  return <ComboboxValueIconPrimitive className={cx("", className)} {...props} />;
}

function ComboboxClear({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxClearPrimitive>) {
  return (
    <ComboboxClearPrimitive
      className={cx(
        "in-data-[slot=combobox-field]:mt-0.75 inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:text-foreground border border-transparent inset-ring inset-ring-transparent bg-clip-padding focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-3.5 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipsPrimitive>) {
  return (
    <ComboboxChipsPrimitive
      className={cx(
        "flex min-h-8 w-full flex-wrap items-center gap-1 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent px-1 py-0.5 text-sm focus-within:inset-ring-foreground/50 focus-within:ring-3 focus-within:ring-ring/50 [&_input]:h-6 [&_input]:w-auto [&_input]:flex-1 [&_input]:min-w-24 [&_input]:border-0 [&_input]:inset-ring-0 [&_input]:bg-transparent [&_input]:ring-0 in-data-[slot=combobox-field]:min-h-0 in-data-[slot=combobox-field]:min-w-0 in-data-[slot=combobox-field]:flex-1 in-data-[slot=combobox-field]:bg-transparent in-data-[slot=combobox-field]:border-0 in-data-[slot=combobox-field]:inset-ring-0 in-data-[slot=combobox-field]:px-0 in-data-[slot=combobox-field]:py-0.75 in-data-[slot=combobox-field]:[&_input]:h-6! in-data-[slot=combobox-field]:[&_input]:mt-0! in-data-[slot=combobox-field]:ring-0 in-data-[slot=combobox-field]:focus-within:ring-0 bg-input/50",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChip({ className, ...props }: React.ComponentProps<typeof ComboboxChipPrimitive>) {
  return (
    <ComboboxChipPrimitive
      className={cx(
        "flex h-6 items-center gap-1 rounded-sm bg-background ps-2 pe-0.5 text-xs font-medium ring-1 ring-foreground/10 outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxChipRemove({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxChipRemovePrimitive>) {
  return (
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
}

function ComboboxChipsOverflow({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxChipsOverflowPrimitive>) {
  return (
    <ComboboxChipsOverflowPrimitive
      className={cx("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function ComboboxArrow({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxArrowPrimitive>) {
  return (
    <ComboboxArrowPrimitive className={cx("size-2 rotate-45 bg-popover", className)} {...props} />
  );
}

function ComboboxList({ className, ...props }: React.ComponentProps<typeof ComboboxListPrimitive>) {
  return <ComboboxListPrimitive className={cx("flex flex-col", className)} {...props} />;
}

function ComboboxItem({ className, ...props }: React.ComponentProps<typeof ComboboxItemPrimitive>) {
  return (
    <ComboboxItemPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm in-data-[presentation=sheet]:min-h-11 in-data-[presentation=sheet]:px-3 outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxItemIndicator({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxItemIndicatorPrimitive>) {
  return (
    <ComboboxItemIndicatorPrimitive
      className={cx("absolute end-2 flex size-4 items-center justify-center", className)}
      {...props}
    >
      {children ?? <CheckIcon aria-hidden />}
    </ComboboxItemIndicatorPrimitive>
  );
}

function ComboboxItemIcon({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemIconPrimitive>) {
  return (
    <ComboboxItemIconPrimitive className={cx("text-muted-foreground", className)} {...props} />
  );
}

function ComboboxItemText({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxItemTextPrimitive>) {
  return <ComboboxItemTextPrimitive className={cx("truncate", className)} {...props} />;
}

function ComboboxSelectAll({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSelectAllPrimitive>) {
  return (
    <ComboboxSelectAllPrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pe-8",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxCreate({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxCreatePrimitive>) {
  return (
    <ComboboxCreatePrimitive
      className={cx(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md px-1.5 py-1 text-sm outline-none select-none data-highlighted:bg-foreground/10 data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function ComboboxGroup({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroupPrimitive>) {
  return <ComboboxGroupPrimitive className={cx("", className)} {...props} />;
}

function ComboboxGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxGroupLabelPrimitive>) {
  return (
    <ComboboxGroupLabelPrimitive
      className={cx("px-1.5 py-1 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

function ComboboxSeparator({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxSeparatorPrimitive>) {
  return (
    <ComboboxSeparatorPrimitive className={cx("-mx-1 my-1 h-px bg-border", className)} {...props} />
  );
}

function ComboboxEmpty({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxEmptyPrimitive>) {
  return (
    <ComboboxEmptyPrimitive
      className={cx("py-6 text-center text-sm text-muted-foreground empty:hidden", className)}
      {...props}
    />
  );
}

function ComboboxStatus({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxStatusPrimitive>) {
  return (
    <ComboboxStatusPrimitive
      className={cx(
        "px-1.5 py-1 text-xs font-medium text-muted-foreground empty:hidden",
        className,
      )}
      {...props}
    />
  );
}

// "auto" throws where `matchMedia` is missing, as in jsdom: vercel-labs/ui#1541.
const Combobox = ((props: React.ComponentProps<typeof ComboboxPrimitive>) => (
  <ComboboxPrimitive
    presentation={typeof matchMedia === "function" ? "auto" : undefined}
    {...props}
  />
)) as typeof ComboboxPrimitive;

function ComboboxItems(props: React.ComponentProps<typeof ComboboxItemsPrimitive>) {
  return <ComboboxItemsPrimitive {...props} />;
}

function ComboboxValue(props: React.ComponentProps<typeof ComboboxValuePrimitive>) {
  return <ComboboxValuePrimitive {...props} />;
}

function ComboboxContent({
  className,
  ...props
}: React.ComponentProps<typeof ComboboxContentPrimitive>) {
  return (
    <ComboboxContentPrimitive
      className={cx(
        "origin-(--transform-origin) dark isolate rounded-lg border-0 inset-ring-0 bg-popover/70 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none backdrop-blur-2xl backdrop-saturate-150 max-h-(--available-height) min-w-(--anchor-width) overflow-y-auto scrollbar-none overscroll-contain p-1 data-[presentation=sheet]:w-full data-[presentation=sheet]:max-w-lg data-[presentation=sheet]:mx-auto data-[presentation=sheet]:bg-popover data-[presentation=sheet]:p-2 data-[presentation=sheet]:pb-[max(0.5rem,env(safe-area-inset-bottom))] data-[presentation=sheet]:h-[min(24rem,var(--available-height))]",
        className,
      )}
      {...props}
    />
  );
}

// One field: it draws the border and focus ring, with the clear and open buttons inside.
// Pass it to ComboboxContent as `anchor`, so the list takes its width.
function ComboboxField({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="combobox-field"
      className={cx(
        "flex min-h-8 w-full items-start gap-0.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-0.75 transition-colors has-[input:focus-visible]:inset-ring-foreground/50 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50 has-[input[aria-invalid=true]]:inset-ring-destructive has-[input:disabled]:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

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

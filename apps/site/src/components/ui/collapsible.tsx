import { CaretDownIcon } from "@phosphor-icons/react";
import {
  Collapsible as CollapsiblePrimitive,
  CollapsibleTrigger as CollapsibleTriggerPrimitive,
  CollapsiblePanel as CollapsiblePanelPrimitive,
} from "@ui-sdk/react/collapsible";
import { cx } from "@/lib/cx";
import { createTriggerGuard } from "@/lib/trigger-guard";

const triggerGuard = createTriggerGuard();

function Collapsible({
  className,
  onOpenChange,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive>) {
  const { triggers, guard } = triggerGuard.useGuard();

  return (
    <triggerGuard.Triggers value={triggers}>
      <CollapsiblePrimitive
        className={cx("flex flex-col gap-2", className)}
        onOpenChange={guard(onOpenChange)}
        {...props}
      />
    </triggerGuard.Triggers>
  );
}

function CollapsibleTrigger({
  className,
  children,
  ref,
  ...props
}: React.ComponentProps<typeof CollapsibleTriggerPrimitive>) {
  const attach = triggerGuard.useTrigger(ref, false);

  return (
    <CollapsibleTriggerPrimitive
      ref={attach}
      className={
        props.render
          ? className
          : cx(
              "group/collapsible-trigger inline-flex h-8 shrink-0 items-center justify-between gap-1.5 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-border bg-background px-2.5 text-sm font-medium transition-[color,background-color,box-shadow] ease-out select-none motion-reduce:transition-none hover:bg-muted aria-expanded:bg-muted dark:inset-ring-input dark:bg-input/30 outline-none focus-visible:inset-ring-foreground/50 dark:focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              className,
            )
      }
      {...props}
    >
      {typeof children === "function" || props.render ? (
        children
      ) : (
        <>
          {children}
          <CaretDownIcon
            aria-hidden
            className="text-muted-foreground transition-transform duration-200 ease-out group-data-open/collapsible-trigger:rotate-180 motion-reduce:transition-none"
          />
        </>
      )}
    </CollapsibleTriggerPrimitive>
  );
}

// The padding sits inside the animated element: on it, the measured height leaves the padding
// out and the panel jumps at the end. The side room keeps focus rings from being clipped.
function CollapsiblePanel({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CollapsiblePanelPrimitive>) {
  return (
    <CollapsiblePanelPrimitive
      className={cx(
        "-mx-1 h-(--collapsible-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      {(state) => (
        <div className="px-1 py-1">
          {typeof children === "function" ? children(state) : children}
        </div>
      )}
    </CollapsiblePanelPrimitive>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsiblePanel };

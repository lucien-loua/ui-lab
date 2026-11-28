import { CaretDownIcon } from "@phosphor-icons/react";
import {
  Accordion as AccordionPrimitive,
  AccordionItem as AccordionItemPrimitive,
  AccordionHeader as AccordionHeaderPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
} from "@ui-sdk/react/accordion";
import { cx } from "@/lib/cx";

function Accordion({ className, ...props }: React.ComponentProps<typeof AccordionPrimitive>) {
  return <AccordionPrimitive className={cx("flex w-full flex-col", className)} {...props} />;
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionItemPrimitive>) {
  return (
    <AccordionItemPrimitive className={cx("border-b last:border-b-0", className)} {...props} />
  );
}

function AccordionHeader({
  className,
  ...props
}: React.ComponentProps<typeof AccordionHeaderPrimitive>) {
  return <AccordionHeaderPrimitive className={cx("flex", className)} {...props} />;
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionTriggerPrimitive>) {
  return (
    <AccordionTriggerPrimitive
      className={cx(
        "group/accordion-trigger flex flex-1 items-center justify-between gap-4 rounded-lg border border-transparent py-2.5 text-start text-sm font-medium transition-all hover:underline outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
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
            className="size-4 shrink-0 text-muted-foreground transition-transform group-data-open/accordion-trigger:rotate-180"
          />
        </>
      )}
    </AccordionTriggerPrimitive>
  );
}

function AccordionPanel({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPanelPrimitive>) {
  return (
    <AccordionPanelPrimitive
      className={cx(
        "h-(--accordion-panel-height) overflow-hidden pb-2.5 text-sm transition-[height,padding] duration-200 data-starting-style:h-0 data-starting-style:pb-0 data-ending-style:h-0 data-ending-style:pb-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel };

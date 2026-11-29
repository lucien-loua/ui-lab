import { CaretDownIcon } from "@phosphor-icons/react";
import {
  Accordion as AccordionPrimitive,
  AccordionItem as AccordionItemPrimitive,
  AccordionHeader as AccordionHeaderPrimitive,
  AccordionTrigger as AccordionTriggerPrimitive,
  AccordionPanel as AccordionPanelPrimitive,
} from "@ui-sdk/react/accordion";
import { cva, type VariantProps } from "class-variance-authority";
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

const accordionTriggerVariants = cva(
  "group/accordion-trigger flex flex-1 items-center justify-between gap-4 text-start font-medium transition-[background-color,box-shadow] duration-150 ease-out outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
  {
    defaultVariants: { variant: "default" },
    variants: {
      variant: {
        default: "rounded-lg py-2.5 text-sm hover:underline",
        // A full-width heading, for a list of sections in a panel.
        section: "h-8 px-3 text-xs hover:bg-muted focus-visible:ring-inset",
      },
    },
  },
);

function AccordionTrigger({
  className,
  children,
  variant,
  ...props
}: React.ComponentProps<typeof AccordionTriggerPrimitive> &
  VariantProps<typeof accordionTriggerVariants>) {
  return (
    <AccordionTriggerPrimitive
      className={cx(accordionTriggerVariants({ variant }), className)}
      {...props}
    >
      {typeof children === "function" ? (
        children
      ) : (
        <>
          {children}
          <CaretDownIcon
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out motion-reduce:transition-none group-data-open/accordion-trigger:rotate-180"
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
        "h-(--accordion-panel-height) overflow-hidden pb-2.5 text-sm transition-[height,padding] duration-200 ease-out data-starting-style:h-0 data-starting-style:pb-0 data-ending-style:h-0 data-ending-style:pb-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel };

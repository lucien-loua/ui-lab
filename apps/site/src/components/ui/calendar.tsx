import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import {
  CalendarWeekdays as CalendarWeekdaysPrimitive,
  CalendarWeeks as CalendarWeeksPrimitive,
  Calendar as CalendarPrimitive,
  CalendarPrevious as CalendarPreviousPrimitive,
  CalendarNext as CalendarNextPrimitive,
  CalendarHeading as CalendarHeadingPrimitive,
  CalendarGrid as CalendarGridPrimitive,
  CalendarWeekday as CalendarWeekdayPrimitive,
  CalendarDay as CalendarDayPrimitive,
  CalendarMonthSelect as CalendarMonthSelectPrimitive,
  CalendarYearSelect as CalendarYearSelectPrimitive,
} from "@ui-sdk/react/calendar";
import { cx } from "@/lib/cx";

function Calendar({ className, ...props }: React.ComponentProps<typeof CalendarPrimitive>) {
  return (
    <CalendarPrimitive
      className={cx(
        "rounded-lg text-sm flex w-fit flex-wrap items-center justify-between gap-2 p-2",
        className,
      )}
      {...props}
    />
  );
}

function CalendarPrevious({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CalendarPreviousPrimitive>) {
  return (
    <CalendarPreviousPrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <CaretLeftIcon aria-hidden className="rtl:rotate-180" />}
    </CalendarPreviousPrimitive>
  );
}

function CalendarNext({
  className,
  children,
  ...props
}: React.ComponentProps<typeof CalendarNextPrimitive>) {
  return (
    <CalendarNextPrimitive
      className={cx(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
    </CalendarNextPrimitive>
  );
}

function CalendarHeading({
  className,
  ...props
}: React.ComponentProps<typeof CalendarHeadingPrimitive>) {
  return <CalendarHeadingPrimitive className={cx("text-sm font-medium", className)} {...props} />;
}

function CalendarGrid({ className, ...props }: React.ComponentProps<typeof CalendarGridPrimitive>) {
  return (
    <CalendarGridPrimitive className={cx("w-full inset-ring-collapse", className)} {...props} />
  );
}

function CalendarWeekday({
  className,
  ...props
}: React.ComponentProps<typeof CalendarWeekdayPrimitive>) {
  return (
    <CalendarWeekdayPrimitive
      className={cx("size-8 text-xs font-normal text-muted-foreground", className)}
      {...props}
    />
  );
}

function CalendarDay({ className, ...props }: React.ComponentProps<typeof CalendarDayPrimitive>) {
  return (
    <CalendarDayPrimitive
      className={cx(
        "size-8 cursor-default text-center align-middle rounded-md text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-today:bg-muted data-outside:text-muted-foreground data-range-middle:rounded-none data-range-middle:bg-muted data-selected:not-data-range-middle:bg-primary data-selected:not-data-range-middle:text-primary-foreground data-unavailable:text-muted-foreground data-unavailable:line-through data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

function CalendarMonthSelect({
  className,
  ...props
}: React.ComponentProps<typeof CalendarMonthSelectPrimitive>) {
  return (
    <CalendarMonthSelectPrimitive
      className={cx(
        "h-8 min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 w-auto",
        className,
      )}
      {...props}
    />
  );
}

function CalendarYearSelect({
  className,
  ...props
}: React.ComponentProps<typeof CalendarYearSelectPrimitive>) {
  return (
    <CalendarYearSelectPrimitive
      className={cx(
        "h-8 min-w-0 rounded-lg border border-transparent inset-ring bg-clip-padding inset-ring-transparent bg-input/50 px-2.5 py-1 text-base transition-colors placeholder:text-foreground/60 md:text-sm outline-none focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:inset-ring-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-invalid:inset-ring-destructive data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 w-auto",
        className,
      )}
      {...props}
    />
  );
}

function CalendarWeekdays(props: React.ComponentProps<typeof CalendarWeekdaysPrimitive>) {
  return <CalendarWeekdaysPrimitive {...props} />;
}

function CalendarWeeks(props: React.ComponentProps<typeof CalendarWeeksPrimitive>) {
  return <CalendarWeeksPrimitive {...props} />;
}

export {
  Calendar,
  CalendarPrevious,
  CalendarNext,
  CalendarHeading,
  CalendarGrid,
  CalendarWeekday,
  CalendarDay,
  CalendarMonthSelect,
  CalendarYearSelect,
  CalendarWeekdays,
  CalendarWeeks,
};

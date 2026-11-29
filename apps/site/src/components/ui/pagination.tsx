import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import {
  Pagination as PaginationPrimitive,
  PaginationList as PaginationListPrimitive,
  PaginationItem as PaginationItemPrimitive,
  PaginationLink as PaginationLinkPrimitive,
  PaginationFirst as PaginationFirstPrimitive,
  PaginationPrevious as PaginationPreviousPrimitive,
  PaginationNext as PaginationNextPrimitive,
  PaginationLast as PaginationLastPrimitive,
  PaginationEllipsis as PaginationEllipsisPrimitive,
} from "@ui-sdk/react/pagination";
import { cx } from "@/lib/cx";

const Pagination = ({ className, ...props }: React.ComponentProps<typeof PaginationPrimitive>) => (
  <PaginationPrimitive className={cx("mx-auto flex w-full justify-center", className)} {...props} />
);

const PaginationList = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationListPrimitive>) => (
  <PaginationListPrimitive className={cx("flex items-center gap-0.5", className)} {...props} />
);

const PaginationItem = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationItemPrimitive>) => (
  <PaginationItemPrimitive className={cx("", className)} {...props} />
);

const PaginationLink = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLinkPrimitive>) => (
  <PaginationLinkPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8 text-sm text-foreground data-current:border data-current:inset-ring-border",
      className,
    )}
    {...props}
  />
);

const PaginationFirst = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationFirstPrimitive>) => (
  <PaginationFirstPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
      className,
    )}
    {...props}
  />
);

const PaginationPrevious = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof PaginationPreviousPrimitive>) => (
  <PaginationPreviousPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
      className,
    )}
    {...props}
  >
    {children ?? <CaretLeftIcon aria-hidden className="rtl:rotate-180" />}
  </PaginationPreviousPrimitive>
);

const PaginationNext = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof PaginationNextPrimitive>) => (
  <PaginationNextPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
      className,
    )}
    {...props}
  >
    {children ?? <CaretRightIcon aria-hidden className="rtl:rotate-180" />}
  </PaginationNextPrimitive>
);

const PaginationLast = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLastPrimitive>) => (
  <PaginationLastPrimitive
    className={cx(
      "inline-flex shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none focus-visible:inset-ring-1 focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50 data-disabled:pointer-events-none data-disabled:opacity-50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 size-8",
      className,
    )}
    {...props}
  />
);

const PaginationEllipsis = ({
  className,
  ...props
}: React.ComponentProps<typeof PaginationEllipsisPrimitive>) => (
  <PaginationEllipsisPrimitive
    className={cx("flex size-8 items-center justify-center", className)}
    {...props}
  />
);

export {
  Pagination,
  PaginationList,
  PaginationItem,
  PaginationLink,
  PaginationFirst,
  PaginationPrevious,
  PaginationNext,
  PaginationLast,
  PaginationEllipsis,
};

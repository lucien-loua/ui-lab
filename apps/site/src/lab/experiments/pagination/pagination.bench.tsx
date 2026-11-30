import { useState } from "react";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const PaginationBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [page, setPage] = useState(5);
  return (
    <div className="flex w-80 flex-col gap-4 in-data-sized:w-full">
      <Pagination
        aria-label="Results pages"
        pageCount={20}
        page={page}
        disabled={settings.disabled}
        getHref={settings.links ? (next) => `#page-${next}` : undefined}
        data-agent-confirm={confirm}
        onPageChange={(next, details) => {
          if (onChange(details)) {
            setPage(next);
          }
        }}
      >
        <PaginationList>
          {({ items }) => (
            <>
              <PaginationItem>
                <PaginationPrevious aria-label="Previous page" />
              </PaginationItem>
              {items.map((item) => (
                <PaginationItem key={item}>
                  {typeof item === "number" ? (
                    <PaginationLink page={item} />
                  ) : (
                    <PaginationEllipsis />
                  )}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext aria-label="Next page" />
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </Pagination>
      <Result label="Showing" value={`Page ${page} of 20`} className="text-center" />
    </div>
  );
};

export { PaginationBench };

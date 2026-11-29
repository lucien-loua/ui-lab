import type { Settings } from "@/lab/types";

const paginationCode = (settings: Settings) => {
  const root = [
    'aria-label="Results pages"',
    "pageCount={20}",
    "page={page}",
    "onPageChange={(next) => setPage(next)}",
    settings.links && `getHref={(next) => \`#page-\${next}\`}`,
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the page"',
  ].filter(Boolean);
  const wrapper = ['className="flex w-80 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { useState } from "react";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

function ResultsPages() {
  const [page, setPage] = useState(5);
  return (
    <div ${wrapper}>
      <Pagination
${root.map((line) => `        ${line}`).join("\n")}
      >
        <PaginationList>
          {({ items }) => (
            <>
              <PaginationItem>
                <PaginationPrevious aria-label="Previous page" />
              </PaginationItem>
              {items.map((item) => (
                <PaginationItem key={item}>
                  {typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext aria-label="Next page" />
              </PaginationItem>
            </>
          )}
        </PaginationList>
      </Pagination>
      <Field>
        <FieldLabel>Showing</FieldLabel>
        <Input readOnly value={\`Page \${page} of 20\`} />
      </Field>
    </div>
  );
}

export { ResultsPages };
`;
};

export { paginationCode };

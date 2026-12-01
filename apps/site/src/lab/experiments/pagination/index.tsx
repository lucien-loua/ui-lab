import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { paginationCode } from "@/lab/experiments/pagination/pagination.code";

const ref = "Results pages";
const setPage = (value: unknown) => ({ ref, action: "setPage", args: [value] });
const showing = (page: number) => ({
  ref: "Showing",
  action: "expect",
  args: [`Page ${String(page)} of 20`],
});

const pagination: Experiment = {
  id: "pagination",
  name: "Pagination",
  confirm: "Changes the page",
  controls: [
    {
      key: "links",
      label: "getHref",
      description: "The pages are links, to the page's own address.",
    },
    { key: "disabled", label: "disabled", description: "No page or step does anything." },
  ],
  examples: [
    {
      label: "Go to page 8",
      description: "Sets the page, then reads the readout.",
      steps: [setPage(8), showing(8)],
    },
    {
      label: "Next and previous",
      description: "Moves forward, then back.",
      steps: [{ ref, action: "next" }, { ref, action: "previous" }, showing(5)],
    },
    {
      label: "Last page",
      description: "Jumps to the end.",
      steps: [{ ref, action: "last" }, showing(20)],
    },
    {
      label: "Past the end",
      description: "Asks for page 999: the run ends failed, but the page moves to 20.",
      steps: [setPage(999)],
    },
    {
      label: "Expect the page",
      description: "Asks to check the page with expect, which reads null. The run ends failed.",
      steps: [{ ref, action: "expect", args: [5] }],
    },
    {
      label: "Read the pagination",
      description: "Finds it by its label, with its page.",
      query: { within: ref },
    },
  ],
  notes: [
    "An agent sees a `pagination` named by its `aria-label`, with its `page` and `setPage`, `next`, `previous`, `first` and `last`. The number of pages isn't listed, and there is no `press` for a page.",
    'A step reports the new `page` and whatever the app changed with it, and `onPageChange` receives `details.source === "agent"`.',
    "`setPage` out of range fails and still moves: `999` gives `took 20, not 999` with the page now at 20, `0` goes to 1 and `2.5` to 3. Don't read a failed step as nothing changed: read `page` again.",
    "`setPage` takes a number, or text that is one, and refuses other text and `null`. Setting the current page reads `ok: true` with `result: false`. `next` on the last page and `previous` on the first fail with `changed nothing`.",
    "`expect` reads `null`, so it can't check the page: read `page` from the snapshot.",
    "With `getHref`, `setPage` changes the page and the current link, but follows no link: an app that relies on navigation has to navigate in `onPageChange`.",
    "While `disabled`, it offers no step. When the app cancels the agent's change with `details.cancel()`, `setPage` fails with `didn't take`.",
    "Under `data-agent-confirm` on the `Pagination`, every step asks the bridge's `allow` with `step.confirm`. Return false until a person approves.",
  ],
  browserNotes: [
    "In Chrome, the pages and steps are 32 px squares. A focused page shows a 1 px inner line and a 3 px ring, both at 50 %: the inner line was missing, since only its colour was set.",
    "The lab's `Past the end` example ends `failed` while the readout moves to `Page 20 of 20`. With `getHref`, `Go to page 8` shows page 8 and the address keeps no `#page-8`.",
    "In right to left the order mirrors and the arrows turn around. At 390 px the pagination stays inside the frame (35 to 355 px) and nothing scrolls sideways.",
    "Not checked: the light theme, a touch screen, and opening a page link in a new tab.",
  ],
  code: paginationCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/pagination/pagination.bench");
    return { default: bench.PaginationBench };
  }),
};

export { pagination };

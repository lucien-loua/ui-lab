import {
  createFileRoute,
  notFound,
  retainSearchParams,
  stripSearchParams,
} from "@tanstack/react-router";
import { useCallback } from "react";
import { experiments } from "@/lab/experiments";
import { LabProvider } from "@/lab/context";
import { LabError, LabNotFound } from "@/lab/elements/fallback";
import { LabShell } from "@/lab/elements/shell";
import { defaultView, readSearch } from "@/lab/lib/search";
import type { LabSearch } from "@/lab/lib/search";
import { seo } from "@/lib/site/seo";

const Experiment = () => {
  const { component } = Route.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const experiment = experiments.find((item) => item.id === component);
  const onSearchChange = useCallback(
    (change: (current: LabSearch) => LabSearch) => {
      void navigate({ search: change, replace: true, resetScroll: false });
    },
    [navigate],
  );
  if (!experiment) {
    return null;
  }
  return (
    <LabProvider
      key={experiment.id}
      experiment={experiment}
      search={search}
      onSearchChange={onSearchChange}
    >
      <LabShell />
    </LabProvider>
  );
};

const NotFound = () => {
  const { component } = Route.useParams();
  return <LabNotFound id={component} />;
};

const Failed = () => {
  const { component } = Route.useParams();
  const { on, width } = Route.useSearch();
  return <LabError id={component} changed={on !== undefined || width !== undefined} />;
};

export const Route = createFileRoute("/lab/$component")({
  validateSearch: readSearch,
  search: {
    middlewares: [
      stripSearchParams(defaultView),
      retainSearchParams(["tab", "panel", "mode", "policy"]),
    ],
  },
  loader: ({ params }) => {
    if (!experiments.some((item) => item.id === params.component)) {
      notFound({ throw: true });
    }
  },
  head: ({ params }) => {
    const experiment = experiments.find((item) => item.id === params.component);
    if (!experiment) {
      return {
        meta: [{ title: "Component not found · UI Lab" }, { name: "robots", content: "noindex" }],
      };
    }
    return seo({
      title: `${experiment.name} · ui-sdk experiment · UI Lab`,
      description: `How ui-sdk's ${experiment.name} behaves for a person and an AI agent: its settings, agent examples and the code to copy.`,
      path: `/lab/${experiment.id}`,
      image: experiment.id,
      imageAlt: `UI Lab: ${experiment.name}, how it behaves for you and for an AI agent.`,
    });
  },
  component: Experiment,
  notFoundComponent: NotFound,
  errorComponent: Failed,
});

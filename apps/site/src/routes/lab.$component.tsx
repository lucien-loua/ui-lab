import { createFileRoute, notFound } from "@tanstack/react-router";
import { experiments } from "@/lab/experiments";
import { LabProvider } from "@/lab/context";
import { LabError, LabNotFound } from "@/lab/elements/fallback";
import { LabShell } from "@/lab/elements/shell";
import { readWidth } from "@/lab/lib/width";
import { seo } from "@/lib/site/seo";

const Experiment = () => {
  const { component } = Route.useParams();
  const { on, width } = Route.useSearch();
  const navigate = Route.useNavigate();
  const experiment = experiments.find((item) => item.id === component);
  if (!experiment) {
    return null;
  }
  const settings = Object.fromEntries((on?.split(",") ?? []).map((key) => [key, true]));
  return (
    <LabProvider
      key={experiment.id}
      experiment={experiment}
      settings={settings}
      width={width ?? null}
      onSetupChange={({ settings: next, width: nextWidth }) => {
        const enabled = Object.keys(next).filter((key) => next[key]);
        void navigate({
          search: {
            ...(enabled.length > 0 && { on: enabled.join(",") }),
            ...(nextWidth !== null && { width: nextWidth }),
          },
          replace: true,
          resetScroll: false,
        });
      }}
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
  validateSearch: (search: Record<string, unknown>): { on?: string; width?: number } => {
    const on = typeof search.on === "string" && search.on ? search.on : undefined;
    const width = readWidth(search.width) ?? undefined;
    return { ...(on !== undefined && { on }), ...(width !== undefined && { width }) };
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
      description: `How ui-sdk's ${experiment.name} behaves for a person and an AI agent: ${experiment.notes.length} verified notes, its settings, agent examples and the code to copy.`,
      path: `/lab/${experiment.id}`,
    });
  },
  component: Experiment,
  notFoundComponent: NotFound,
  errorComponent: Failed,
});

import { createFileRoute, notFound } from "@tanstack/react-router";
import { experiments } from "@/lab/experiments";
import { LabProvider } from "@/lab/context";
import { Lab } from "@/lab/lab";
import { readWidth } from "@/lab/inspector/width";
import { site } from "@/lib/site";

export const Route = createFileRoute("/lab/$component")({
  // The switches that are on and the width, so a reload or a shared link opens the same setup.
  validateSearch: (search: Record<string, unknown>): { on?: string; width?: number } => {
    const on = typeof search.on === "string" && search.on ? search.on : undefined;
    const width = readWidth(search.width) ?? undefined;
    return { ...(on && { on }), ...(width && { width }) };
  },
  loader: ({ params }) => {
    if (!experiments.some((item) => item.id === params.component)) throw notFound();
  },
  head: ({ params }) => ({ meta: [{ title: `${params.component} · ${site.name} lab` }] }),
  component: Experiment,
  notFoundComponent: () => <p className="p-6 text-sm">No experiment by that name.</p>,
});

function Experiment() {
  const { component } = Route.useParams();
  const { on, width } = Route.useSearch();
  const navigate = Route.useNavigate();
  const experiment = experiments.find((item) => item.id === component);
  if (!experiment) return null;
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
            ...(nextWidth && { width: nextWidth }),
          },
          replace: true,
          resetScroll: false,
        });
      }}
    >
      <Lab />
    </LabProvider>
  );
}

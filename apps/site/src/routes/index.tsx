import { Link, createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { AgentDemo } from "@/components/home/agent-demo";
import { ComponentPalette } from "@/components/component-palette";
import { ConnectAgent } from "@/components/home/connect-agent";
import { DitherField } from "@/components/primitives/dither";
import { HeroTitle } from "@/components/home/hero-title";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { experiments } from "@/lab/experiments";
import { defaultHome, readHomeSearch } from "@/lib/site/home-search";
import type { HomeSearch } from "@/lib/site/home-search";
import { getOrigin, seo, siteName } from "@/lib/site/seo";

const homeTitle = "UI Lab · An open-source playground for ui-sdk";
const homeDescription =
  "See how each ui-sdk component behaves for you and for an AI agent, then add it to your app, by hand or through your coding agent over MCP.";

const Home = () => {
  const { component = defaultHome.component, client = defaultHome.client } = Route.useSearch();
  const navigate = Route.useNavigate();
  const change = (changes: HomeSearch) => {
    void navigate({
      search: (current) => ({ ...current, ...changes }),
      replace: true,
      resetScroll: false,
    });
  };
  const experiment = experiments.find((item) => item.id === component) ?? experiments[0];
  return (
    <div className="flex min-h-dvh flex-col">
      <header data-agent-hidden className="sticky top-0 z-10 shrink-0 border-b bg-background">
        <div className="flex h-14 items-center justify-between gap-4 px-3">
          <Logo className="h-5 w-auto" />
          <div className="flex items-center gap-3">
            <ComponentPalette
              experiment={experiment}
              onPick={(id) => {
                change({ component: id });
              }}
            />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto grid w-full max-w-480 min-[1921px]:border-x lg:min-h-[calc(100dvh-3.5rem-1px)] lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-1 xl:h-[calc(100dvh-3.5rem-1px)] xl:max-[1399px]:min-h-176 min-[1400px]:min-h-160">
        <div
          data-agent-hidden
          className="flex flex-col gap-8 border-b px-6 py-12 lg:border-e lg:border-b-0 lg:px-12 lg:pt-12 lg:pb-16"
        >
          <div className="flex flex-col gap-4">
            <HeroTitle />
            <p className="max-w-prose text-lg text-pretty text-muted-foreground min-[1920px]:text-xl">
              An open-source playground for{" "}
              <a
                href="https://ui-sdk.dev"
                target="_blank"
                rel="noreferrer"
                className="rounded-sm text-foreground underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-3 focus-visible:ring-ring"
              >
                ui-sdk
              </a>
              . See how each component behaves for you and for an AI agent, then add it to your app.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="lg"
              render={<Link to="/lab/$component" params={{ component: experiment.id }} />}
            >
              Open {experiment.name} in the lab
            </Button>
          </div>
          <section
            aria-label="Connect an agent"
            className="relative -mx-6 -mt-8 -mb-12 flex min-h-0 min-w-0 flex-1 flex-col justify-end px-6 pt-8 pb-12 lg:-mx-12 lg:-mb-16 lg:px-12 lg:pb-12"
          >
            <DitherField className="absolute inset-0 hidden lg:block" />
            <div className="relative flex min-h-0 flex-col bg-background">
              <ConnectAgent
                url={`${getOrigin()}/mcp`}
                client={client}
                onClientChange={(id) => {
                  change({ client: id });
                }}
              />
            </div>
          </section>
        </div>
        <AgentDemo key={experiment.id} experiment={experiment} />
      </main>
    </div>
  );
};

export const Route = createFileRoute("/")({
  validateSearch: readHomeSearch,
  search: { middlewares: [stripSearchParams(defaultHome)] },
  head: () => {
    const head = seo({ title: homeTitle, description: homeDescription, path: "/" });
    return {
      ...head,
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteName,
            url: `${getOrigin()}/`,
            description: homeDescription,
          }),
        },
      ],
    };
  },
  component: Home,
});

import { Link, createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { usePreference } from "@ui-sdk/react/preferences";
import { useMemo } from "react";
import { AgentDemo } from "@/components/home/agent-demo";
import { ComponentPalette } from "@/components/component-palette";
import { ConnectAgent } from "@/components/home/connect-agent";
import { DitherField } from "@/components/primitives/dither";
import { HeroTitle } from "@/components/home/hero-title";
import { GithubLink } from "@/components/github-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { experiments } from "@/lab/experiments";
import { createCodingAgent } from "@/lib/site/coding-agent";
import { defaultHome, readHomeSearch } from "@/lib/site/home-search";
import type { HomeSearch } from "@/lib/site/home-search";
import { requestCookie } from "@/lib/site/request-cookie";
import { getOrigin, seo, siteName } from "@/lib/site/seo";
import { useWide } from "@/lib/site/use-wide";

const homeTitle = "UI Lab · An open-source playground for ui-sdk";
const homeDescription =
  "See how each ui-sdk component behaves for you and for an AI agent, then add it to your app, by hand or through your coding agent over MCP.";

const Home = () => {
  const codingAgent = useMemo(() => createCodingAgent(requestCookie()), []);
  const saved = usePreference(codingAgent);
  const { component = defaultHome.component, client: linked } = Route.useSearch();
  const client = linked ?? saved.value;
  const navigate = Route.useNavigate();
  const change = (changes: HomeSearch) => {
    void navigate({
      search: (current) => ({ ...current, ...changes }),
      replace: true,
      resetScroll: false,
    });
  };
  const experiment = experiments.find((item) => item.id === component) ?? experiments[0];
  const wide = useWide();
  return (
    <div className="flex min-h-dvh flex-col">
      <header data-agent-hidden className="sticky top-0 z-10 shrink-0 border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-480 items-center justify-between gap-4 px-6 min-[1921px]:border-x lg:ps-12 lg:pe-3">
          <Logo className="h-5 w-auto" />
          <div className="flex items-center gap-3">
            <ComponentPalette
              experiment={experiment}
              onPick={(id) => {
                change({ component: id });
              }}
            />
            <GithubLink />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto grid h-[calc(100dvh-3.5rem-1px)] min-h-152 w-full max-w-480 grid-rows-1 min-[1921px]:border-x lg:min-h-166 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div
          data-agent-hidden
          className="flex min-h-0 min-w-0 flex-col gap-6 px-6 py-8 lg:gap-8 lg:border-e lg:px-12 lg:pt-12 lg:pb-16"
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
            className="relative -mx-6 -mt-6 -mb-8 flex min-h-0 min-w-0 flex-1 flex-col px-6 pt-6 pb-8 lg:-mx-12 lg:-mt-8 lg:-mb-16 lg:justify-end lg:px-12 lg:pt-8 lg:pb-12"
          >
            <DitherField className="absolute inset-0" interactive={false} />
            <div className="relative flex min-h-0 flex-col bg-background">
              <ConnectAgent
                url={`${getOrigin()}/mcp`}
                client={client}
                onClientChange={(id) => {
                  codingAgent.set(id);
                  change({ client: id });
                }}
              />
            </div>
          </section>
        </div>
        {wide && (
          <div className="min-h-0 min-w-0 max-lg:hidden">
            <AgentDemo key={experiment.id} experiment={experiment} />
          </div>
        )}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/")({
  validateSearch: readHomeSearch,
  search: { middlewares: [stripSearchParams({ component: defaultHome.component })] },
  head: () => {
    const head = seo({
      title: homeTitle,
      description: homeDescription,
      path: "/",
      image: "home",
      imageAlt: "UI Lab: see how each component behaves for you and for an AI agent.",
    });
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

import { Link, createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { ArrowUpIcon, CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { useMemo, useRef } from "react";

import { AgentDemo } from "@/components/home/agent-demo";
import { ComponentPalette } from "@/components/component-palette";
import { Hint } from "@/components/hint";
import { ConnectAgent } from "@/components/home/connect-agent";
import { DitherField } from "@/components/primitives/dither";
import { HeroTitle } from "@/components/home/hero-title";
import { Notes } from "@/components/home/notes";
import { SiteHeader, useHiddenOnScroll } from "@/components/home/header";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaViewport,
  createScrollAreaController,
} from "@/components/ui/scroll-area";
import { experiments } from "@/lab/experiments";
import { defaultHome, readHomeSearch } from "@/lib/site/home-search";
import type { HomeSearch } from "@/lib/site/home-search";
import { useKeyboardScroll } from "@/lib/site/use-keyboard-scroll";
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
  const header = useHiddenOnScroll();
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = useMemo(() => createScrollAreaController(), []);
  useKeyboardScroll(scroller);
  return (
    <div className="relative flex h-dvh flex-col">
      <SiteHeader hidden={header.hidden}>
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
      </SiteHeader>
      <ScrollArea controller={scroll} className="group/scroll min-h-0 flex-1">
        <ScrollAreaViewport
          ref={scroller}
          tabIndex={-1}
          className="scrollbar-none focus-visible:inset-ring-0 focus-visible:ring-0"
          data-scroll-restoration-id="home"
          aria-label="Home"
          onScroll={(event) => {
            header.onScroll(event);
          }}
        >
          <ScrollAreaContent className="max-lg:pt-14">
            <main className="mx-auto w-full max-w-480 min-[1921px]:border-x">
              <div
                className={`${section} lg:min-h-[min(calc(100dvh-3.5rem-1px),56.25rem)] lg:grid-rows-1 xl:h-[min(calc(100dvh-3.5rem-1px),56.25rem)] xl:max-[1399px]:min-h-176 min-[1400px]:min-h-160`}
              >
                <div data-agent-hidden className={`${intro} gap-8 lg:pt-12`}>
                  <div className="flex flex-col gap-4">
                    <HeroTitle />
                    <p className={`${lead} text-lg min-[1920px]:text-xl`}>
                      An open-source playground for{" "}
                      <a
                        href="https://ui-sdk.dev"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-sm text-foreground underline underline-offset-4 outline-none hover:no-underline focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        ui-sdk
                      </a>
                      . See how each component behaves for you and for an AI agent, then add it to
                      your app.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="lg"
                      render={<Link to="/lab/$component" params={{ component: experiment.id }} />}
                    >
                      Open {experiment.name} in the lab
                    </Button>
                    <Button
                      size="lg"
                      variant="outline"
                      render={
                        <a href="#notes">
                          See what’s verified
                          <CaretDownIcon aria-hidden data-icon="inline-end" />
                        </a>
                      }
                    />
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
              </div>

              <section
                data-agent-hidden
                id="notes"
                aria-labelledby="notes-title"
                className={cn(section, "lg:min-h-[min(calc(100dvh-3.5rem-1px),56.25rem)]")}
              >
                <div className={`${intro} items-start`}>
                  <h2 id="notes-title" className={title}>
                    What’s verified about {experiment.name}
                  </h2>
                  <p className={lead}>
                    {experiment.browserNotes
                      ? "The first notes are covered by tests, which run in jsdom. The others were checked by hand in a browser."
                      : "Each note is covered by a test. The tests run in jsdom rather than a browser."}
                  </p>
                  <Button
                    variant="outline"
                    render={<Link to="/lab/$component" params={{ component: experiment.id }} />}
                  >
                    Open {experiment.name} in the lab
                  </Button>
                </div>
                <div
                  className={cn(
                    "flex flex-col divide-y",
                    experiment.browserNotes &&
                      "min-[1920px]:grid min-[1920px]:grid-cols-2 min-[1920px]:divide-x min-[1920px]:divide-y-0",
                  )}
                >
                  <div className="flex flex-col divide-y">
                    {experiment.browserNotes && (
                      <h3 className="hidden px-6 pt-8 pb-3 text-sm font-medium min-[1920px]:block lg:px-12">
                        Covered by a test
                      </h3>
                    )}
                    <Notes notes={experiment.notes} />
                  </div>
                  {experiment.browserNotes && (
                    <div className="flex flex-col divide-y">
                      <h3 className="px-6 pt-8 pb-3 text-sm font-medium lg:px-12">
                        Checked by hand in a browser, not by a test
                      </h3>
                      <Notes notes={experiment.browserNotes} />
                    </div>
                  )}
                </div>
              </section>
            </main>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <Hint label="Back to top">
          <Button
            data-agent-hidden
            variant="outline"
            size="icon"
            aria-label="Back to top"
            className="absolute inset-e-6 bottom-4 z-10 transition-[color,background-color,box-shadow,opacity,visibility,translate] group-data-at-start/scroll:invisible group-data-at-start/scroll:opacity-0 motion-reduce:transition-none"
            onClick={() => {
              scroll.scrollToStart({ behavior: "smooth" });
            }}
          >
            <ArrowUpIcon aria-hidden />
          </Button>
        </Hint>
      </ScrollArea>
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

const section = "grid border-b lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";
const intro = "flex flex-col gap-4 border-b px-6 py-12 lg:border-e lg:border-b-0 lg:px-12 lg:py-16";
const title =
  "font-heading text-3xl leading-[1.15] font-medium tracking-[-0.03em] text-balance xl:text-4xl";
const lead = "max-w-prose text-pretty text-muted-foreground";

import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpIcon, CaretDownIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { useMemo, useRef, useState } from "react";

import { AgentDemo } from "@/components/home/agent-demo";
import { ComponentPalette } from "@/components/component-palette";
import { Hint } from "@/components/hint";
import { ConnectAgent } from "@/components/home/connect-agent";
import { DotField } from "@/components/primitives/dot-field";
import { HeroTitle } from "@/components/home/hero-title";
import { Notes } from "@/components/home/notes";
import { SiteHeader, useHiddenOnScroll } from "@/components/home/header";
import { ThemeToggle } from "@/components/theme-toggle";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  createScrollAreaController,
} from "@/components/ui/scroll-area";
import { experiments } from "@/lab/experiments";
import { getMcpOverview } from "@/lib/mcp/overview";
import { useKeyboardScroll } from "@/lib/site/use-keyboard-scroll";
import { getOrigin, seo, siteName } from "@/lib/site/seo";

const homeTitle = "UI Lab · An open-source playground for ui-sdk";
const homeDescription =
  "See how each ui-sdk component behaves for you and for an AI agent, then add it to your app, by hand or through your coding agent over MCP.";

const Home = () => {
  const { features } = Route.useLoaderData();
  const [pickedId, setPickedId] = useState("select");
  const experiment = experiments.find((item) => item.id === pickedId) ?? experiments[0];
  const header = useHiddenOnScroll();
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = useMemo(() => createScrollAreaController(), []);
  useKeyboardScroll(scroller);
  return (
    <div className="relative flex h-dvh flex-col">
      <SiteHeader hidden={header.hidden}>
        <div className="mx-auto flex h-14 w-full max-w-480 items-center justify-between gap-4 px-3 lg:px-12">
          <Logo className="h-5 w-auto" />
          <div className="flex items-center gap-3">
            <ComponentPalette experiment={experiment} onPick={setPickedId} />
            <ThemeToggle />
          </div>
        </div>
      </SiteHeader>
      <ScrollArea controller={scroll} className="group/scroll min-h-0 flex-1">
        <ScrollAreaViewport
          ref={scroller}
          tabIndex={-1}
          className="focus-visible:inset-ring-0 focus-visible:ring-0"
          data-scroll-restoration-id="home"
          aria-label="Home"
          onScroll={(event) => {
            header.onScroll(event);
          }}
        >
          <ScrollAreaContent className="max-lg:pt-14">
            <main className="mx-auto w-full max-w-480 min-[1921px]:border-x">
              <div
                className={`${section} lg:h-[calc(100dvh-3.5rem)] lg:max-h-225 lg:min-h-144 lg:grid-rows-1`}
              >
                <div data-agent-hidden className={`${intro} gap-8 lg:pt-12`}>
                  <div className="flex flex-col gap-4">
                    <HeroTitle />
                    <p className={`${lead} text-lg min-[1920px]:text-xl`}>
                      An open-source playground for{" "}
                      <a
                        href="https://ui-sdk.dev"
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
                      render={<a href="#connect">Connect an agent</a>}
                    />
                  </div>
                  <a
                    href="#notes"
                    className="flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    See what’s verified
                    <CaretDownIcon aria-hidden className="size-4" />
                  </a>
                  <DotField className="-mx-12 -mt-8 -mb-16 hidden min-h-0 flex-1 lg:block" />
                </div>
                <AgentDemo key={experiment.id} experiment={experiment} />
              </div>

              <section
                data-agent-hidden
                id="notes"
                aria-labelledby="notes-title"
                className={section}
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

              <section
                data-agent-hidden
                id="connect"
                aria-labelledby="connect-title"
                className={section}
              >
                <div className={`${intro} min-w-0`}>
                  <h2 id="connect-title" className={title}>
                    Connect an agent
                  </h2>
                  <p className={lead}>
                    Add the lab to the coding agent of the app that needs a component, or let the
                    agent set it up from a prompt.
                  </p>
                  <ConnectAgent url={`${getOrigin()}/mcp`} />
                </div>
                <dl className="flex flex-col min-[1920px]:grid min-[1920px]:grid-cols-2 min-[1920px]:content-start">
                  {features.map((feature) => (
                    <div
                      key={feature.name}
                      className="flex flex-1 flex-col justify-center gap-1 border-b px-6 py-5 last:border-b-0 lg:px-12 sm:max-[1920px]:flex-row sm:max-[1920px]:items-center sm:max-[1920px]:justify-start sm:max-[1920px]:gap-6 min-[1920px]:justify-start min-[1920px]:gap-2 min-[1920px]:py-8 min-[1920px]:last:border-b min-[1920px]:odd:border-e"
                    >
                      <dt className="flex shrink-0 items-baseline gap-2 sm:max-[1920px]:w-56">
                        <code className="font-mono text-sm">{feature.name}</code>
                        <span className="text-xs text-muted-foreground">{feature.kind}</span>
                      </dt>
                      <dd className="max-w-prose text-sm text-muted-foreground">
                        {feature.description}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </main>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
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
  loader: async () => await getMcpOverview(),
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

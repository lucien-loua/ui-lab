import { Link, createFileRoute } from "@tanstack/react-router";
import { CaretDownIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { CopyButton } from "@/components/code/copy-button";
import { AgentDemo } from "@/components/home/agent-demo";
import { ComponentPalette } from "@/components/home/component-palette";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UiLabLogo } from "@/components/layout/ui-lab-logo";
import { Button } from "@/components/ui/button";
import { experiments } from "@/lab/experiments";
import { getMcpOverview } from "@/lib/mcp/overview";
import { getOrigin, seo, siteName } from "@/lib/seo";

const homeTitle = "UI Lab · ui-sdk components tried by people and AI agents";
const homeDescription =
  "Use each ui-sdk component yourself, watch an AI agent operate it, read what the lab verified, then copy it into your app through the lab's MCP server.";

export const Route = createFileRoute("/")({
  loader: () => getMcpOverview(),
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

// Notes mark code with backticks.
function Note({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 ? (
      <code key={index} dir="ltr" className="font-mono text-xs text-foreground">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

function Command() {
  const command = `claude mcp add --transport http ui-lab ${getOrigin()}/mcp`;
  return (
    <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 rounded-[18px] border border-transparent inset-ring bg-clip-padding inset-ring-border bg-muted/40 py-2 ps-3 pe-2">
      <code className="min-w-40 flex-1 font-mono text-xs/5 wrap-anywhere">{command}</code>
      <CopyButton text={command} label="Copy the command" />
    </div>
  );
}

const section = "grid border-b lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";
const intro = "flex flex-col gap-4 px-6 py-12 lg:border-e lg:px-12 lg:py-16";
const title = "text-3xl font-semibold tracking-tight text-balance";
const lead = "max-w-prose text-pretty text-muted-foreground";

function Home() {
  const { components, features } = Route.useLoaderData();
  const [id, setId] = useState(experiments[0].id);
  const experiment = experiments.find((item) => item.id === id) ?? experiments[0];
  return (
    <div className="flex min-h-dvh flex-col">
      <header
        data-agent-hidden
        className="flex h-14 items-center justify-between gap-4 border-b px-3 lg:px-12"
      >
        <UiLabLogo className="h-5 w-auto" />
        <div className="flex items-center gap-3">
          <ComponentPalette experiment={experiment} onPick={setId} />
          <ThemeToggle />
        </div>
      </header>
      <main>
        {/* One screen tall on wide viewports, down to a height where the demo still works. */}
        <div className={`${section} lg:h-[calc(100dvh-3.5rem)] lg:min-h-144 lg:grid-rows-1`}>
          <div data-agent-hidden className={`${intro} justify-center gap-8`}>
            <h1 className="text-4xl leading-[1.05] font-semibold tracking-tighter text-balance xl:text-5xl 2xl:text-7xl">
              Know a component before you ship it
            </h1>
            <p className={`${lead} text-lg`}>
              A personal lab for ui-sdk. Use a component yourself, watch an agent operate it, then
              have your coding agent copy it into your app.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="lg"
                render={<Link to="/lab/$component" params={{ component: experiment.id }} />}
              >
                Open {experiment.name} in the lab
              </Button>
              <Button size="lg" variant="outline" render={<a href="#connect" />}>
                Connect an agent
              </Button>
            </div>
            <a
              href="#notes"
              className="flex w-fit items-center gap-1 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
            >
              See what’s verified
              <CaretDownIcon aria-hidden className="size-4" />
            </a>
          </div>
          <AgentDemo key={experiment.id} experiment={experiment} />
        </div>

        <section data-agent-hidden id="notes" aria-labelledby="notes-title" className={section}>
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
          <div className="flex flex-col divide-y">
            <ul className="flex flex-1 flex-col divide-y">
              {experiment.notes.map((note) => (
                <li
                  key={note}
                  className="flex flex-1 items-center px-6 py-5 text-sm text-muted-foreground lg:px-12"
                >
                  <p className="max-w-prose">
                    <Note text={note} />
                  </p>
                </li>
              ))}
            </ul>
            {experiment.browserNotes && (
              <div className="flex flex-col divide-y">
                <h3 className="px-6 pt-8 pb-3 text-sm font-medium lg:px-12">
                  Checked by hand in a browser, not by a test
                </h3>
                <ul className="flex flex-col divide-y">
                  {experiment.browserNotes.map((note) => (
                    <li
                      key={note}
                      className="flex items-center px-6 py-5 text-sm text-muted-foreground lg:px-12"
                    >
                      <p className="max-w-prose">
                        <Note text={note} />
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section data-agent-hidden aria-labelledby="coverage-title" className={section}>
          <div className={intro}>
            <h2 id="coverage-title" className={title}>
              {experiments.length} of {components.length} components tried
            </h2>
            <p className={lead}>
              The filled ones have an experiment. The others are styled, and an agent can copy them,
              but their behaviour hasn’t been tried here.
            </p>
          </div>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] content-center gap-2 px-6 py-12 lg:px-12">
            {components.map(({ id, tried }) => (
              <li key={id} className="flex">
                {tried ? (
                  <Button
                    className="w-full justify-start font-mono text-xs"
                    render={<Link to="/lab/$component" params={{ component: id }} />}
                  >
                    {id}
                    <span className="sr-only"> (tried)</span>
                  </Button>
                ) : (
                  <span className="flex h-8 w-full items-center px-2.5 font-mono text-xs text-muted-foreground">
                    {id}
                    <span className="sr-only"> (not tried)</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section data-agent-hidden id="connect" aria-labelledby="connect-title" className={section}>
          <div className={intro}>
            <h2 id="connect-title" className={title}>
              Connect an agent
            </h2>
            <p className={lead}>
              Run this in the app that needs a component, with Claude Code. It works while the lab
              is running at this address.
            </p>
            <Command />
          </div>
          <dl className="flex flex-col divide-y">
            {features.map((feature) => (
              <div
                key={feature.name}
                className="flex flex-1 flex-col justify-center gap-1 px-6 py-5 sm:flex-row sm:items-center sm:justify-start sm:gap-6 lg:px-12"
              >
                <dt className="flex shrink-0 items-baseline gap-2 sm:w-56">
                  <code className="font-mono text-sm">{feature.name}</code>
                  <span className="text-xs text-muted-foreground">{feature.kind}</span>
                </dt>
                <dd className="max-w-prose text-sm text-muted-foreground">{feature.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
    </div>
  );
}

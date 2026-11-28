import { ArrowRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Preview } from "@/components/home/preview";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { site } from "@/lib/site";

export const Route = createFileRoute("/")({
  component: Home,
  head: () => ({
    meta: [{ title: site.name }, { name: "description", content: site.description }],
  }),
});

function Home() {
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4">
      <header className="flex h-14 items-center justify-between gap-4 border-b">
        <Link to="/" className="font-semibold">
          {site.name}
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Button variant="ghost" render={<Link to="/components" />}>
            Components
          </Button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-16 py-16 md:py-24">
        <section className="flex flex-col items-center gap-6 text-center">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-5xl">
            Components you can make your own
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">{site.description}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button size="lg" render={<Link to="/components" />}>
              Browse components
              <ArrowRightIcon aria-hidden data-icon="inline-end" className="rtl:rotate-180" />
            </Button>
            <Button size="lg" variant="outline" render={<a href={site.docsUrl} />}>
              ui-sdk docs
              <ArrowUpRightIcon aria-hidden data-icon="inline-end" />
            </Button>
          </div>
        </section>
        <section aria-labelledby="preview-title" className="flex flex-col gap-4">
          <h2 id="preview-title" className="sr-only">
            Preview
          </h2>
          <Preview />
        </section>
      </main>
      <footer className="border-t py-6 text-sm text-muted-foreground">
        Built on{" "}
        <a href={site.docsUrl} className="text-foreground underline underline-offset-4">
          ui-sdk
        </a>
        .
      </footer>
    </div>
  );
}

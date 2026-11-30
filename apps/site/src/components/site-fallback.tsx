import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { ComponentPalette } from "@/components/component-palette";
import { Logo } from "@/components/logo";
import { Message } from "@/components/message";
import { GithubLink } from "@/components/github-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { focusTitle } from "@/lib/site/focus-title";
import { usePageTitle } from "@/lib/site/use-page-title";

const SiteFallback = (props: React.ComponentProps<typeof Message>) => {
  const navigate = useNavigate();
  return (
    <div className="flex h-dvh flex-col">
      <header
        data-agent-hidden
        className="flex h-14 shrink-0 items-center justify-between gap-2 border-b px-3"
      >
        <Link
          to="/"
          aria-label="UI Lab home"
          className="-m-1 p-1 outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo className="h-5 w-auto" />
        </Link>
        <div className="flex items-center gap-2">
          <ComponentPalette
            experiment={null}
            onPick={async (component) => {
              await navigate({ to: "/lab/$component", params: { component } });
            }}
          />
          <GithubLink />
          <ThemeToggle />
        </div>
      </header>
      <Message {...props} />
    </div>
  );
};

const SiteNotFound = () => (
  <SiteFallback
    word="404"
    title="Page not found"
    description="Check the address, choose a component, or go back to the home page."
  >
    <Button variant="outline" render={<Link to="/" />}>
      Back to home
    </Button>
  </SiteFallback>
);

const SiteError = () => {
  const router = useRouter();
  useEffect(focusTitle, []);
  usePageTitle("Unable to show this page");
  return (
    <SiteFallback
      word="error"
      title="Unable to show this page"
      description="Try again, or choose a component."
    >
      <Button
        variant="outline"
        onClick={async () => {
          await router.invalidate();
          focusTitle();
        }}
      >
        Try again
      </Button>
    </SiteFallback>
  );
};

export { SiteError, SiteNotFound };

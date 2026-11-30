import { HeadContent, Scripts, createRootRoute, useRouter } from "@tanstack/react-router";
import { prepareAnnouncements } from "@ui-sdk/core";
import { useEffect } from "react";

import { SiteError } from "@/components/site-fallback";
import { Preferences } from "@/components/ui/preferences";
import { colorScheme } from "@/lib/site/color-scheme";
import { focusTitle } from "@/lib/site/focus-title";
import { highlightCss } from "@/lib/site/highlight";
import { platformScript } from "@/lib/site/platform";
import { siteName } from "@/lib/site/seo";
import appCss from "@/styles/global.css?url";

const sitePreferences = [colorScheme];

const RootDocument = ({ children }: { children: React.ReactNode }) => {
  useFocusTitleOnNavigation();
  useEffect(() => {
    prepareAnnouncements(document);
  }, []);
  return (
    <html lang="en" data-color-scheme={colorScheme.initialState.value} suppressHydrationWarning>
      <head>
        <HeadContent />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
      </head>
      <body>
        <Preferences preferences={sitePreferences}>{children}</Preferences>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      { title: siteName },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
    scripts: [{ children: platformScript }],
    styles: [{ children: highlightCss }],
  }),
  shellComponent: RootDocument,
  errorComponent: SiteError,
});

const useFocusTitleOnNavigation = () => {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe("onResolved", ({ pathChanged }) => {
        if (!pathChanged) {
          return;
        }
        focusTitle();
      }),
    [router],
  );
};

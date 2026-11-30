import { HeadContent, Scripts, createRootRoute, useRouter } from "@tanstack/react-router";
import { prepareAnnouncements } from "@ui-sdk/core";
import { useEffect } from "react";

import { SiteError, SiteNotFound } from "@/components/site-fallback";
import { focusTitle } from "@/lib/site/focus-title";
import { highlightCss } from "@/lib/site/highlight";
import { platformScript } from "@/lib/site/platform";
import { siteName } from "@/lib/site/seo";
import { themeScript } from "@/lib/site/theme";
import appCss from "@/styles/global.css?url";

const RootDocument = ({ children }: { children: React.ReactNode }) => {
  useFocusTitleOnNavigation();
  useEffect(() => {
    prepareAnnouncements(document);
  }, []);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      ...(matches.length === 1
        ? [{ title: `Page not found · ${siteName}` }, { name: "robots", content: "noindex" }]
        : [{ title: siteName }]),
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
    scripts: [{ children: themeScript }, { children: platformScript }],
    styles: [{ children: highlightCss }],
  }),
  shellComponent: RootDocument,
  notFoundComponent: SiteNotFound,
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

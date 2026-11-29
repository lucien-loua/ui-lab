import { HeadContent, Scripts, createRootRoute, useRouter } from "@tanstack/react-router";
import { prepareAnnouncements } from "@ui-sdk/core";
import { useEffect } from "react";

import { highlightCss } from "@/lib/highlight";
import { themeScript } from "@/lib/theme";
import appCss from "@/styles/global.css?url";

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
      {
        title: "UI Lab",
      },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  shellComponent: RootDocument,
});

function useFocusTitleOnNavigation() {
  const router = useRouter();
  useEffect(
    () =>
      router.subscribe("onResolved", ({ pathChanged }) => {
        if (!pathChanged) return;
        const title = document.querySelector<HTMLElement>("h1");
        title?.setAttribute("tabindex", "-1");
        title?.focus({ preventScroll: true });
      }),
    [router],
  );
}

function RootDocument({ children }: { children: React.ReactNode }) {
  useFocusTitleOnNavigation();
  // Some screen readers skip the first message of a live region added after load.
  useEffect(() => prepareAnnouncements(document), []);
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Outside head(): TanStack keeps one meta per name. */}
        <meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff" />
        <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0a0a0a" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <style dangerouslySetInnerHTML={{ __html: highlightCss }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

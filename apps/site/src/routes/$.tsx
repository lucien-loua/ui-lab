import { createFileRoute, notFound } from "@tanstack/react-router";
import { SiteNotFound } from "@/components/site-fallback";
import { siteName } from "@/lib/site/seo";

export const Route = createFileRoute("/$")({
  loader: () => {
    notFound({ throw: true });
  },
  head: () => ({
    meta: [{ title: `Page not found · ${siteName}` }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: SiteNotFound,
});

import { createFileRoute } from "@tanstack/react-router";
import { experiments } from "@/lab/experiments";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const { origin } = new URL(request.url);
        const paths = ["/", ...experiments.map((experiment) => `/lab/${experiment.id}`)];
        const urls = paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`);
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
        return new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});

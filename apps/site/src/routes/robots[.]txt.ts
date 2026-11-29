import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const { origin } = new URL(request.url);
        const body = [
          "User-agent: *",
          "Allow: /",
          "Disallow: /mcp",
          `Sitemap: ${origin}/sitemap.xml`,
          "",
        ];
        return new Response(body.join("\n"), {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});

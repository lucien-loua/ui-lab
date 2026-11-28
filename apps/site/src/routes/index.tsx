import { createFileRoute } from "@tanstack/react-router";
import { BookmarkButton } from "@/components/bookmark-button";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-4">
      <BookmarkButton />
    </section>
  );
}

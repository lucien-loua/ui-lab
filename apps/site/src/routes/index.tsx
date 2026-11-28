import { createFileRoute, redirect } from "@tanstack/react-router";
import { experiments } from "@/lab/experiments";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/lab/$component", params: { component: experiments[0].id } });
  },
});

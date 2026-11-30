import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { ComponentPalette } from "@/components/component-palette";
import { Message } from "@/components/message";
import { SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { experiments } from "@/lab/experiments";
import { closest } from "@/lib/site/closest";
import { focusTitle } from "@/lib/site/focus-title";
import { Explorer } from "@/lab/elements/explorer";

const leftSide: ["left"] = ["left"];

const LabFallback = ({ id, ...message }: React.ComponentProps<typeof Message> & { id: string }) => {
  const navigate = useNavigate();
  return (
    <SidebarProvider sides={leftSide}>
      <Explorer current={id} />
      <SidebarInset>
        <SidebarHeader data-agent-hidden className="justify-between px-3">
          <div className="flex min-w-0 items-center gap-2">
            <SidebarTrigger label="Toggle experiments" />
            <ComponentPalette
              experiment={experiments.find((item) => item.id === id) ?? null}
              onPick={async (component) => {
                await navigate({ to: "/lab/$component", params: { component } });
              }}
            />
          </div>
          <ThemeToggle />
        </SidebarHeader>
        <Message {...message} />
      </SidebarInset>
    </SidebarProvider>
  );
};

const LabNotFound = ({ id }: { id: string }) => {
  const near = closest(
    id,
    experiments.map((item) => item.id),
  );
  return (
    <LabFallback
      id={id}
      word={id.toLowerCase()}
      otherwise="404"
      title={
        <>
          No experiment called “<bdi>{id}</bdi>”
        </>
      }
      description={
        near.length > 0
          ? "Open the closest component, or choose another one."
          : "Choose another component, or go back to the home page."
      }
    >
      {experiments
        .filter((item) => near.includes(item.id))
        .toSorted((a, b) => near.indexOf(a.id) - near.indexOf(b.id))
        .map((item) => (
          <Button
            key={item.id}
            render={<Link to="/lab/$component" params={{ component: item.id }} />}
            variant={item.id === near[0] ? "default" : "outline"}
          >
            Open {item.name}
          </Button>
        ))}
      <Button variant={near.length > 0 ? "ghost" : "outline"} render={<Link to="/" />}>
        Back to home
      </Button>
    </LabFallback>
  );
};

const LabError = ({ id, changed }: { id: string; changed: boolean }) => {
  const router = useRouter();
  const navigate = useNavigate();
  useEffect(focusTitle, []);
  const name = experiments.find((item) => item.id === id)?.name ?? id;
  return (
    <LabFallback
      id={id}
      word={id}
      otherwise="error"
      torn
      title={`Unable to show ${name}`}
      description={
        changed
          ? "Try again, or reset its settings if one of them causes the error."
          : "Try again, or choose another component."
      }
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
      {changed && (
        <Button
          variant="outline"
          onClick={async () => {
            await navigate({ to: "/lab/$component", params: { component: id }, search: {} });
            focusTitle();
          }}
        >
          Reset settings
        </Button>
      )}
    </LabFallback>
  );
};

export { LabError, LabNotFound };

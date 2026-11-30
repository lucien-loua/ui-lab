import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect } from "react";
import { ComponentPalette } from "@/components/component-palette";
import { SidebarHeader, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { experiments } from "@/lab/experiments";
import { focusTitle } from "@/lib/site/focus-title";
import { Explorer } from "@/lab/elements/explorer";

const leftSide: ["left"] = ["left"];

const LabFallback = ({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
}) => {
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
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto p-6 text-center">
          <div className="m-auto flex max-w-sm flex-col items-center gap-6">
            <div className="flex flex-col gap-2">
              <h1 className="font-heading text-base font-medium text-balance wrap-anywhere outline-none">
                {title}
              </h1>
              <p className="text-sm text-pretty text-muted-foreground">{description}</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">{children}</div>
          </div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

const LabNotFound = ({ id }: { id: string }) => (
  <LabFallback
    id={id}
    title={
      <>
        No experiment called “<bdi>{id}</bdi>”
      </>
    }
    description="Choose another component, or go back to the home page."
  >
    <Button variant="outline" render={<Link to="/" />}>
      Back to home
    </Button>
  </LabFallback>
);

const LabError = ({ id, changed }: { id: string; changed: boolean }) => {
  const router = useRouter();
  const navigate = useNavigate();
  useEffect(focusTitle, []);
  const name = experiments.find((item) => item.id === id)?.name ?? id;
  return (
    <LabFallback
      id={id}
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

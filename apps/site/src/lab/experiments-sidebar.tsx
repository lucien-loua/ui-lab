import { useLab } from "@/lab/context";
import { Link } from "@tanstack/react-router";
import { UiSdkLogo } from "@/components/layout/ui-sdk-logo";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { experiments } from "@/lab/experiments";

function ExperimentsSidebar() {
  const current = useLab().meta.experiment.id;
  return (
    <Sidebar data-agent-hidden title="Experiments">
      <SidebarHeader>
        <div className="flex items-baseline gap-2">
          <UiSdkLogo className="h-4 w-auto shrink-0" />
          <span aria-hidden className="text-[22px] leading-none font-light text-foreground/25">
            /
          </span>
          {/* 22px gives "lab" the height of the 16px logo's letters. */}
          <span className="text-[22px] leading-none font-semibold">lab</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Experiments" className="flex flex-col gap-1">
          {experiments.map((item) => (
            <Button
              key={item.id}
              variant={item.id === current ? "secondary" : "ghost"}
              className="justify-start"
              render={
                <Link
                  to="/lab/$component"
                  params={{ component: item.id }}
                  aria-current={item.id === current ? "page" : undefined}
                />
              }
            >
              {item.name}
            </Button>
          ))}
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}

export { ExperimentsSidebar };

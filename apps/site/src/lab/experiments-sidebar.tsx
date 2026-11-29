import { useLab } from "@/lab/context";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Sidebar, SidebarContent, SidebarHeader } from "@/components/ui/sidebar";
import { experiments } from "@/lab/experiments";

const ExperimentsSidebar = () => {
  const current = useLab().meta.experiment.id;
  return (
    <Sidebar data-agent-hidden title="Experiments">
      <SidebarHeader>
        <Link
          to="/"
          aria-label="UI Lab home"
          className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Logo className="h-5 w-auto shrink-0" />
        </Link>
      </SidebarHeader>
      <SidebarContent className="scrollbar-none scroll-fade-y">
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
};

export { ExperimentsSidebar };

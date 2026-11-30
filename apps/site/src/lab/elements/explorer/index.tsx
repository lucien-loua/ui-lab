import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { Sidebar, SidebarHeader } from "@/components/sidebar";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { experiments } from "@/lab/experiments";

const Explorer = ({ current }: { current: string }) => (
  <Sidebar data-agent-hidden title="Experiments">
    <SidebarHeader>
      <Link
        to="/"
        aria-label="UI Lab home"
        className="-m-1 p-1 outline-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Logo className="h-5 w-auto shrink-0" />
      </Link>
    </SidebarHeader>
    <ScrollArea className="min-h-0 flex-1">
      <ScrollAreaViewport render={<nav />} aria-label="Experiments" className="scroll-fade-y">
        <ScrollAreaContent className="flex flex-col gap-1 p-3">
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
        </ScrollAreaContent>
      </ScrollAreaViewport>
      <ScrollAreaScrollbar orientation="vertical">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    </ScrollArea>
  </Sidebar>
);

export { Explorer };

import { TerminalWindowIcon } from "@phosphor-icons/react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { ComponentPalette } from "@/components/component-palette";
import { Hint } from "@/components/hint";
import { SidebarHeader, SidebarTrigger } from "@/components/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useLab } from "@/lab/context";

const WebMcpBadge = ({ active = false, className }: { active?: boolean; className: string }) => (
  <span
    className={cn(
      "hidden h-8 items-center gap-2 border border-transparent bg-muted bg-clip-padding px-2.5 text-xs",
      className,
    )}
  >
    <span
      aria-hidden
      data-active={active || undefined}
      className="size-1.5 bg-current text-destructive shadow-[0_0_4px_color-mix(in_oklab,currentColor_40%,transparent)] data-active:text-success"
    />
    {active ? "WebMCP" : "No WebMCP"}
  </span>
);

const LabHeader = () => {
  const { state, actions, meta } = useLab();
  const navigate = useNavigate();
  return (
    <SidebarHeader data-agent-hidden className="justify-between px-3">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger label="Toggle experiments" />
        <h1 className="sr-only">{meta.experiment.name}</h1>
        <ComponentPalette
          experiment={meta.experiment}
          onPick={async (component) => {
            await navigate({ to: "/lab/$component", params: { component } });
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        {state.webmcp !== false && (
          <WebMcpBadge
            active
            className={state.webmcp === null ? "sm:in-data-webmcp:flex" : "sm:flex"}
          />
        )}
        {state.webmcp !== true && (
          <WebMcpBadge
            className={state.webmcp === null ? "sm:not-in-data-webmcp:flex" : "sm:flex"}
          />
        )}
        <ThemeToggle />
        <Hint label="Toggle panel" shortcut="mod+j">
          <Button
            variant="outline"
            size="icon"
            aria-label="Toggle panel"
            aria-expanded={state.panelOpen}
            onClick={() => {
              actions.togglePanel();
            }}
          >
            <TerminalWindowIcon aria-hidden />
          </Button>
        </Hint>
        <SidebarTrigger side="right" label="Toggle inspector" />
      </div>
    </SidebarHeader>
  );
};

export { LabHeader };

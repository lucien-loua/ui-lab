import { TerminalWindowIcon } from "@phosphor-icons/react";
import { useNavigate } from "@tanstack/react-router";
import { ComponentPalette } from "@/components/component-palette";
import { Hint } from "@/components/hint";
import { SidebarHeader, SidebarTrigger } from "@/components/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { useLab } from "@/lab/context";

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
        {state.webmcp !== null && (
          <span className="hidden h-8 items-center gap-2 border border-transparent bg-muted bg-clip-padding px-2.5 text-xs sm:flex">
            <span
              aria-hidden
              data-active={state.webmcp || undefined}
              className="size-1.5 bg-current text-destructive shadow-[0_0_4px_color-mix(in_oklab,currentColor_40%,transparent)] data-active:text-success"
            />
            {state.webmcp ? "WebMCP" : "No WebMCP"}
          </span>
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
        <SidebarTrigger side="right" label="Toggle observation" />
      </div>
    </SidebarHeader>
  );
};

export { LabHeader };

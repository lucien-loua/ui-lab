import { useLab } from "@/lab/context";
import { TerminalWindowIcon } from "@phosphor-icons/react";
import { Hint } from "@/components/layout/hint";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { SidebarHeader, SidebarTrigger } from "@/components/ui/sidebar";

const webmcpStatus = (webmcp: boolean | null) => {
  if (webmcp === null) {
    return "";
  }
  return webmcp ? "WebMCP tools registered" : "No WebMCP in this browser";
};

const LabHeader = () => {
  const { state, actions, meta } = useLab();
  return (
    <SidebarHeader data-agent-hidden className="justify-between px-3">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger label="Toggle experiments" />
        <h1 className="truncate font-semibold">{meta.experiment.name}</h1>
      </div>
      <div className="flex items-center gap-2">
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {webmcpStatus(state.webmcp)}
        </span>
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

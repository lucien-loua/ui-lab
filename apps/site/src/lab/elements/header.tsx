import { TerminalWindowIcon } from "@phosphor-icons/react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { CopyButton } from "@/components/code/copy-button";
import { ComponentPalette } from "@/components/component-palette";
import { Hint } from "@/components/hint";
import { SidebarHeader, SidebarTrigger } from "@/components/sidebar";
import { GithubLink } from "@/components/github-link";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useLab } from "@/lab/context";

const WebMcpDot = ({ active = false }: { active?: boolean }) => (
  <span
    aria-hidden
    data-active={active || undefined}
    className="size-1.5 bg-current text-destructive shadow-[0_0_4px_color-mix(in_oklab,currentColor_40%,transparent)] data-active:text-success"
  />
);

const flag = "chrome://flags/#enable-webmcp-testing";

const tools = [
  { name: "snapshot", description: "Lists the components on the page." },
  { name: "query", description: "Finds components and reads them." },
  { name: "act", description: "Runs steps on them." },
];

const WebMcpBadge = ({
  active = false,
  title,
  description,
  className,
  children,
}: {
  active?: boolean;
  title: string;
  description: string;
  className: string;
  children: React.ReactNode;
}) => (
  <Popover openOnHover>
    <PopoverTrigger
      render={
        <Button
          variant="secondary"
          className={cn("hidden h-8 items-center gap-2 px-2.5 text-xs font-normal", className)}
        />
      }
    >
      <WebMcpDot active={active} />
      {active ? "WebMCP" : "No WebMCP"}
    </PopoverTrigger>
    <PopoverContent data-agent-hidden className="w-100 gap-3 p-3">
      <PopoverTitle>{title}</PopoverTitle>
      <PopoverDescription className="text-xs">{description}</PopoverDescription>
      {children}
    </PopoverContent>
  </Popover>
);

const WebMcpOn = ({ className }: { className: string }) => (
  <WebMcpBadge
    active
    title="WebMCP is on"
    description="This browser can give the page's tools to an agent."
    className={className}
  >
    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-xs">
      {tools.map((tool) => (
        <div key={tool.name} className="contents">
          <dt>
            <code>{tool.name}</code>
          </dt>
          <dd className="text-muted-foreground">{tool.description}</dd>
        </div>
      ))}
    </dl>
    <p className="text-xs text-muted-foreground">
      “Agent steps” in the settings allows each step, asks you first or refuses it.
    </p>
  </WebMcpBadge>
);

const WebMcpOff = ({ className }: { className: string }) => (
  <WebMcpBadge
    title="Turn on WebMCP"
    description="This browser can't give the page's tools to an agent. Chrome can, behind a flag."
    className={className}
  >
    <ol className="flex list-decimal flex-col gap-2 ps-5 text-xs">
      <li>
        Open this address in Chrome:
        <span className="mt-1 flex items-center justify-between gap-1 bg-muted ps-2">
          <code className="min-w-0 wrap-anywhere">{flag}</code>
          <CopyButton text={flag} label="Copy the address" iconOnly className="shrink-0" />
        </span>
      </li>
      <li>Set “WebMCP for testing” to Enabled.</li>
      <li>Relaunch Chrome and come back to this page.</li>
    </ol>
  </WebMcpBadge>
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
          <WebMcpOn className={state.webmcp === null ? "sm:in-data-webmcp:flex" : "sm:flex"} />
        )}
        {state.webmcp !== true && (
          <WebMcpOff className={state.webmcp === null ? "sm:not-in-data-webmcp:flex" : "sm:flex"} />
        )}
        <GithubLink />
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

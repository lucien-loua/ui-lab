import { CaretDownIcon, RobotIcon } from "@phosphor-icons/react";
import { cn } from "cn";
import { Tokens } from "@/components/code/code-block";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { Outcome } from "@/components/home/agent-chat/ask";

const enter =
  "transition-[opacity,translate] duration-200 ease-out starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none";

const UserMessage = ({ text, settings }: { text: string; settings: string[] }) => (
  <article aria-label="You" className={cn("flex flex-col items-end gap-1", enter)}>
    <p className="max-w-[85%] bg-primary px-3 py-2 text-sm text-primary-foreground wrap-anywhere">
      {text}
    </p>
    {settings.length > 0 && (
      <p className="max-w-[85%] text-xs text-muted-foreground wrap-anywhere">
        Settings: {settings.join(", ")}
      </p>
    )}
  </article>
);

const Typing = () => (
  <p className="flex h-6 items-center gap-1">
    <span className="sr-only">The agent is working</span>
    {[0, 150, 300].map((delay) => (
      <span
        key={delay}
        aria-hidden
        style={{ animationDelay: `${delay}ms` }}
        className="size-1.5 animate-pulse bg-muted-foreground motion-reduce:animate-none"
      />
    ))}
  </p>
);

const ToolCall = ({ outcome }: { outcome: Outcome }) => (
  <Collapsible className="gap-0 border border-transparent inset-ring bg-clip-padding inset-ring-border bg-muted/40">
    <CollapsibleTrigger
      render={
        <button
          type="button"
          aria-label={`${outcome.call}, ${outcome.ok ? "succeeded" : "failed"} in ${outcome.ms} ms. What the agent got back`}
        />
      }
      className="group/call flex w-full items-center gap-2 px-3 py-2 text-start font-mono text-xs outline-none select-none focus-visible:inset-ring focus-visible:inset-ring-foreground/50 focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span
        aria-hidden
        data-ok={outcome.ok || undefined}
        className="size-1.5 shrink-0 bg-destructive data-ok:bg-success"
      />
      <span className="min-w-0 flex-1 truncate">{outcome.call}</span>
      <span className="shrink-0 text-muted-foreground tabular-nums">{outcome.ms} ms</span>
      <CaretDownIcon
        aria-hidden
        className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 ease-out group-data-open/call:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
    <CollapsiblePanel className="mx-0">
      <pre
        dir="ltr"
        aria-label="What the agent got back"
        className="border-t p-3 font-mono text-xs/5 whitespace-pre-wrap wrap-anywhere"
      >
        <code>
          <Tokens code={JSON.stringify(outcome.result, null, 2)} lang="json" />
        </code>
      </pre>
    </CollapsiblePanel>
  </Collapsible>
);

const AgentMessage = ({ outcome }: { outcome: Outcome | null }) => (
  <article aria-label="Agent" className={cn("flex gap-3", enter)}>
    <span aria-hidden className="flex size-6 shrink-0 items-center justify-center bg-muted">
      <RobotIcon className="size-4" weight="fill" />
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      {outcome === null ? (
        <Typing />
      ) : (
        <>
          <ToolCall outcome={outcome} />
          <p className={cn("text-sm wrap-anywhere", outcome.ok ? undefined : "text-destructive")}>
            {outcome.reply}
          </p>
        </>
      )}
    </div>
  </article>
);

export { AgentMessage, UserMessage };

import { RobotIcon } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ask } from "@/components/home/agent-chat/ask";
import type { Outcome } from "@/components/home/agent-chat/ask";
import { AgentMessage, UserMessage } from "@/components/home/agent-chat/messages";
import { Button } from "@/components/ui/button";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
  createScrollAreaController,
} from "@/components/ui/scroll-area";
import { wait } from "@/lab/lib/wait";
import type { Control, Example } from "@/lab/types";

interface Turn {
  id: number;
  request: string;
  settings: string[];
  outcome: Outcome | null;
}

const stop = (run: React.RefObject<AbortController | null>) => {
  run.current?.abort();
  run.current = null;
};

const AgentChat = ({
  examples,
  controls,
  onPrepare,
  onNewChat,
}: {
  examples: Example[];
  controls: Control[];
  onPrepare: (example: Example) => Promise<void>;
  onNewChat: () => void;
}) => {
  const [turns, setTurns] = useState<Turn[]>([]);
  const next = useRef(0);
  const run = useRef<AbortController | null>(null);
  const log = useMemo(() => createScrollAreaController(), []);
  const busy = turns.some((turn) => turn.outcome === null);

  useEffect(
    () => () => {
      stop(run);
    },
    [],
  );

  const send = async (example: Example) => {
    if (busy) {
      return;
    }
    const id = next.current;
    next.current += 1;
    const settings = controls
      .filter((control) => example.settings?.[control.key] === true)
      .map((control) => control.label);
    setTurns((all) => [...all, { id, request: example.label, settings, outcome: null }]);
    log.scrollToEnd({ behavior: "smooth" });
    const controller = new AbortController();
    run.current = controller;
    const answer = async () => {
      await onPrepare(example);
      return await ask(example, controller.signal);
    };
    const [outcome] = await Promise.all([answer(), wait(650)]);
    setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, outcome } : turn)));
  };

  return (
    <section
      data-agent-hidden
      aria-label="Agent chat"
      className="flex size-full min-h-0 flex-col bg-background"
    >
      <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b px-4">
        <h2 className="font-mono text-xs text-muted-foreground">Agent</h2>
        <Button
          variant="ghost"
          className="aria-disabled:opacity-50"
          aria-disabled={turns.length === 0 || undefined}
          onClick={() => {
            if (turns.length === 0) {
              return;
            }
            stop(run);
            setTurns([]);
            onNewChat();
          }}
        >
          New chat
        </Button>
      </header>
      <ScrollArea stickToEnd controller={log} className="min-h-0 flex-1">
        <ScrollAreaViewport
          role="log"
          aria-label="Conversation"
          aria-live="polite"
          className="scroll-fade-y"
        >
          <ScrollAreaContent className="flex min-h-full flex-col gap-4 p-4">
            {turns.length === 0 ? (
              <div className="m-auto flex max-w-xs flex-col items-center gap-2 text-center">
                <RobotIcon aria-hidden className="size-6 text-muted-foreground" />
                <p className="text-sm font-medium">Ask the agent to use the component</p>
                <p className="text-xs text-muted-foreground">
                  It acts on the component above through ui-sdk, the way an AI agent does. You can
                  also use the component yourself.
                </p>
              </div>
            ) : (
              turns.map((turn) => (
                <div key={turn.id} className="flex flex-col gap-4">
                  <UserMessage text={turn.request} settings={turn.settings} />
                  <AgentMessage outcome={turn.outcome} />
                </div>
              ))
            )}
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="vertical" className="inset-e-3">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>
      <footer className="shrink-0 border-t p-3">
        <fieldset className="flex min-w-0 flex-wrap gap-2">
          <legend className="sr-only">Ask the agent</legend>
          {examples.map((example) => (
            <Button
              key={example.label}
              variant="outline"
              className="aria-disabled:opacity-50"
              aria-disabled={busy || undefined}
              onClick={async () => {
                await send(example);
              }}
            >
              {example.label}
            </Button>
          ))}
        </fieldset>
      </footer>
    </section>
  );
};

export { AgentChat };

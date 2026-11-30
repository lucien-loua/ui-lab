import { useEffect, useMemo, useState } from "react";

import { AgentChat } from "@/components/home/agent-chat";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  createResizableController,
} from "@/components/ui/resizable";
import { setAllow } from "@/lab/agent/bridge";
import { wait } from "@/lab/lib/wait";
import type { Example, Experiment, Settings } from "@/lab/types";

const settleTime = 100;

const picks = (examples: Example[]) => [
  ...examples.filter((example) => "steps" in example).slice(0, 3),
  ...examples.filter((example) => "query" in example).slice(0, 1),
];

const none: Settings = {};

const enabled = (settings: Settings) => Object.keys(settings).filter((key) => settings[key]);

const AgentDemo = ({ experiment }: { experiment: Experiment }) => {
  const [session, setSession] = useState(0);
  const [settings, setSettings] = useState(none);
  const { Bench } = experiment;
  const rows = useMemo(() => createResizableController(), []);

  useEffect(() => {
    setAllow(() => true);
    return () => {
      setAllow(() => false);
    };
  }, []);

  return (
    <Resizable
      orientation="vertical"
      controller={rows}
      className="h-full min-h-0 min-w-0 rounded-none border-0 inset-ring-0"
    >
      <ResizablePanel id="home-bench" defaultSize={60} minSize="240px" className="overflow-hidden">
        <ScrollArea className="size-full bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[1.25rem_1.25rem]">
          <ScrollAreaViewport
            aria-label="Component"
            render={<section />}
            className="has-data-[slot$=-backdrop]:static"
          >
            <ScrollAreaContent className="flex min-h-full flex-col p-3 sm:p-4">
              <div className="m-auto *:h-auto rounded-xl bg-card p-4 shadow-sm ring-1 ring-foreground/5 sm:p-6 dark:ring-foreground/10">
                <Bench
                  key={`${session} ${enabled(settings).join(" ")}`}
                  settings={settings}
                  onChange={() => true}
                />
              </div>
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar orientation="vertical" className="inset-e-3">
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollArea>
      </ResizablePanel>
      <ResizableHandle
        aria-label="Resize the chat"
        data-agent-hidden
        onDoubleClick={() => {
          rows.setLayout([60, 40]);
        }}
        className="relative before:absolute before:inset-x-0 before:-top-1.5 before:h-3"
      />
      <ResizablePanel id="home-chat" defaultSize={40} minSize="280px" className="overflow-hidden">
        <AgentChat
          examples={picks(experiment.examples)}
          controls={experiment.controls}
          onPrepare={async (example) => {
            const next = example.settings ?? none;
            if (enabled(next).join(" ") !== enabled(settings).join(" ")) {
              setSettings(next);
              await wait(settleTime);
            }
          }}
          onNewChat={() => {
            setSession((count) => count + 1);
            setSettings(none);
          }}
        />
      </ResizablePanel>
    </Resizable>
  );
};

export { AgentDemo, picks };

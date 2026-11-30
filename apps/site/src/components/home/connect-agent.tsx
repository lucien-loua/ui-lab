import { SparkleIcon } from "@phosphor-icons/react";
import { Markdown } from "@tanstack/markdown/react";
import { Tokens } from "@/components/code/code-block";
import type { Language } from "@/components/code/code-block";
import { CopyButton } from "@/components/code/copy-button";
import { Logo } from "@/components/logo";
import { prose } from "@/components/prose";
import {
  ScrollArea,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { isClient } from "@/lib/site/home-search";
import type { ClientId } from "@/lib/site/home-search";

const PromptIcon = ({ className }: { className?: string }) => (
  <SparkleIcon aria-hidden weight="fill" className={className} />
);

const json = (value: unknown) =>
  JSON.stringify(value, null, 2).replaceAll(/\[\s+(?<item>"[^"]*")\s+\]/gu, "[$<item>]");

interface Client {
  id: ClientId;
  name: string;
  Icon: React.ComponentType<{ className?: string }>;
  step?: string;
  text: string;
  lang?: Language;
  markdown?: boolean;
}

const clients = (url: string): Client[] => [
  {
    id: "prompt",
    name: "Prompt",
    Icon: PromptIcon,
    markdown: true,
    text: `Connect this project to UI Lab, an MCP server that shares ui-sdk components.

- **Name:** \`ui-lab\`
- **URL:** \`${url}\`
- **Transport:** Streamable HTTP, no sign-in

1. Add it to this project's MCP configuration, the way your coding agent does it. Keep the servers already there.
2. Tell me if I have to restart you or approve the server.
3. Once its tools are available, call \`list_components\` and ask me which one to add.`,
  },
  {
    id: "claude-code",
    name: "Claude Code",
    Icon: Logo.ClaudeCode,
    lang: "shell",
    step: "Run in your app’s folder.",
    text: `claude mcp add --transport http ui-lab ${url}`,
  },
  {
    id: "cursor",
    name: "Cursor",
    Icon: Logo.Cursor,
    lang: "json",
    step: "Add to .cursor/mcp.json in your app.",
    text: json({ mcpServers: { "ui-lab": { url } } }),
  },
  {
    id: "vs-code",
    name: "VS Code",
    Icon: Logo.VsCode,
    lang: "json",
    step: "Add to .mcp.json at your app’s root.",
    text: json({ mcpServers: { "ui-lab": { type: "http", url, tools: ["*"] } } }),
  },
  {
    id: "codex",
    name: "Codex",
    Icon: Logo.Codex,
    lang: "toml",
    step: "Add to .codex/config.toml in your app, once the project is trusted.",
    text: `[mcp_servers.ui-lab]\nurl = "${url}"`,
  },
  {
    id: "other",
    name: "Others",
    Icon: Logo.Mcp,
    step: "Add a Streamable HTTP server with this URL. It needs no sign-in.",
    text: url,
  },
];

const ConnectAgent = ({
  url,
  client: current,
  onClientChange,
}: {
  url: string;
  client: ClientId;
  onClientChange: (client: ClientId) => void;
}) => {
  const list = clients(url);
  return (
    <Tabs
      value={current}
      onValueChange={(value) => {
        if (isClient(value)) {
          onClientChange(value);
        }
      }}
      className="relative min-h-0 min-w-0 gap-0 border border-transparent after:pointer-events-none after:absolute after:-inset-px after:inset-ring after:inset-ring-border"
    >
      <TabsList
        aria-label="Setup"
        size="sm"
        className="grid h-auto w-full grid-cols-3 border-b p-1"
      >
        {list.map((client) => (
          <TabsTab key={client.id} value={client.id} className="h-7">
            <client.Icon className="size-3.5" />
            {client.name}
          </TabsTab>
        ))}
      </TabsList>
      {list.map((client) => (
        <TabsPanel
          key={client.id}
          value={client.id}
          keepMounted
          className="flex min-h-0 min-w-0 flex-col not-data-selected:hidden"
        >
          {client.step !== undefined && (
            <p className="min-h-13 px-3 pt-3 text-sm text-muted-foreground">{client.step}</p>
          )}
          <ScrollArea
            className={
              client.step === undefined
                ? "min-h-0 xl:h-79 xl:min-h-24"
                : "min-h-0 xl:h-66 xl:min-h-24"
            }
          >
            <ScrollAreaViewport
              render={<section />}
              aria-label={`${client.name} setup`}
              className={
                client.step === undefined
                  ? "min-h-79 scroll-fade xl:min-h-0"
                  : "min-h-66 scroll-fade xl:min-h-0"
              }
            >
              {client.markdown === true ? (
                <div className="flex flex-col gap-3 p-3 text-sm/6">
                  <Markdown components={prose}>{client.text}</Markdown>
                </div>
              ) : (
                <pre
                  dir="ltr"
                  className="px-3 pt-2 pb-3 font-mono text-xs/5 whitespace-pre-wrap wrap-anywhere"
                >
                  <code>
                    {client.lang === undefined ? (
                      client.text
                    ) : (
                      <Tokens code={client.text} lang={client.lang} />
                    )}
                  </code>
                </pre>
              )}
            </ScrollAreaViewport>
            <ScrollAreaScrollbar orientation="vertical">
              <ScrollAreaThumb />
            </ScrollAreaScrollbar>
          </ScrollArea>
          <div className="flex justify-end border-t p-1">
            <CopyButton text={client.text} label={`Copy for ${client.name}`} />
          </div>
        </TabsPanel>
      ))}
    </Tabs>
  );
};

export { ConnectAgent };

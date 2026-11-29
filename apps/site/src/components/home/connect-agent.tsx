import { SparkleIcon } from "@phosphor-icons/react";
import { CopyButton } from "@/components/code/copy-button";
import { logos } from "@/components/logo";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";

function PromptIcon({ className }: { className?: string }) {
  return <SparkleIcon aria-hidden weight="fill" className={className} />;
}

// A list of one stays on its line, so every snippet fits the same height.
function json(value: unknown) {
  return JSON.stringify(value, null, 2).replace(/\[\s+("[^"]*")\s+\]/g, "[$1]");
}

function clients(url: string) {
  return [
    {
      id: "prompt",
      name: "Prompt",
      Icon: PromptIcon,
      step: "Not sure? Paste this into your coding agent, in your app.",
      text: `Connect this project to UI Lab, an MCP server that shares ui-sdk components.

Name: ui-lab
URL: ${url}
Transport: Streamable HTTP, no sign-in

1. Add it to this project's MCP configuration, the way your coding agent does it. Keep the servers already there.
2. Tell me if I have to restart you or approve the server.
3. Once its tools are available, call list_components and ask me which one to add.`,
    },
    {
      id: "claude-code",
      name: "Claude Code",
      Icon: logos.claudeCode,
      step: "Run in your app’s folder.",
      text: `claude mcp add --transport http ui-lab ${url}`,
    },
    {
      id: "cursor",
      name: "Cursor",
      Icon: logos.cursor,
      step: "Add to .cursor/mcp.json in your app.",
      text: json({ mcpServers: { "ui-lab": { url } } }),
    },
    {
      id: "vs-code",
      name: "VS Code",
      Icon: logos.vsCode,
      step: "Add to .mcp.json at your app’s root.",
      text: json({ mcpServers: { "ui-lab": { type: "http", url, tools: ["*"] } } }),
    },
    {
      id: "codex",
      name: "Codex",
      Icon: logos.codex,
      step: "Add to .codex/config.toml in your app, once the project is trusted.",
      text: `[mcp_servers.ui-lab]\nurl = "${url}"`,
    },
    {
      id: "other",
      name: "Others",
      Icon: logos.mcp,
      step: "Add a Streamable HTTP server with this URL. It needs no sign-in.",
      text: url,
    },
  ];
}

function ConnectAgent({ url }: { url: string }) {
  const list = clients(url);
  return (
    <Tabs
      defaultValue={list[0].id}
      className="min-w-0 gap-0 border border-transparent inset-ring inset-ring-border"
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
          className="flex min-w-0 flex-col not-data-selected:hidden"
        >
          <p className="min-h-13 px-3 pt-3 text-sm text-muted-foreground">{client.step}</p>
          <pre
            dir="ltr"
            className="min-h-66 px-3 pt-2 pb-3 font-mono text-xs/5 whitespace-pre-wrap wrap-anywhere"
          >
            <code>{client.text}</code>
          </pre>
          <div className="flex justify-end border-t p-1">
            <CopyButton text={client.text} label={`Copy for ${client.name}`} />
          </div>
        </TabsPanel>
      ))}
    </Tabs>
  );
}

export { ConnectAgent };

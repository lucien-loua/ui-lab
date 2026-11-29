# UI Lab

UI Lab is an open-source playground for [ui-sdk](https://ui-sdk.dev). It shows how each component behaves for you and for an AI agent, and gives those components to your coding agent over MCP.

Each experiment ends in a component you can ship, with the best UX and agent practices built in. Try it in the browser, watch an agent use it, then add it to your app. Everything is open: use it, question it, improve it.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/lab-dark.png">
  <img src=".github/assets/lab-light.png" alt="The Alert Dialog experiment: an agent asks to press Delete forever, the person can refuse or allow it, and a side panel shows what the agent sees.">
</picture>

## Quick start

Install [Vite+](https://viteplus.dev/guide/) (you'll also need Node 22.18 or newer), then:

```sh
vp install
vp run site#dev     # http://localhost:4000
```

Want your coding agent to add components for you? With the lab running, in your app's folder:

```sh
claude mcp add --transport http ui-lab http://localhost:4000/mcp
```

Then ask it: “Add the dialog from UI Lab to this app.” Using another agent? [Pick your setup](#connect-your-coding-agent).

## What you can do

- **Play with a component.** Open `/lab/<id>`, turn on `disabled`, switch to right to left, set a narrow width, and see what happens.
- **See what the agent sees.** Read its snapshot, run `act()` and `query()` yourself, and follow each change in the journal.
- **Take the code.** Copy it from the page, or let your agent fetch the files, packages and notes over MCP. The components are in [`apps/site/src/components/ui`](apps/site/src/components/ui): ui-sdk with Tailwind CSS 4, plus extra safeguards for agent actions.
- **Trust the notes, or check them.** Each one comes from an automated test or from a manual check in a browser, and says which. Components without an experiment are styled but not verified yet: a good place to start contributing.

## Connect your coding agent

The lab's MCP server is at `http://localhost:4000/mcp` while the dev server runs. It speaks Streamable HTTP, needs no sign-in and is read-only. The home page has the same setups, with a copy button.

**Any agent.** Paste this into your coding agent, in your app:

```text
Connect this project to UI Lab, an MCP server that shares ui-sdk components.

Name: ui-lab
URL: http://localhost:4000/mcp
Transport: Streamable HTTP, no sign-in

1. Add it to this project's MCP configuration, the way your coding agent does it. Keep the servers already there.
2. Tell me if I have to restart you or approve the server.
3. Once its tools are available, call list_components and ask me which one to add.
```

**Claude Code.** Run in your app's folder:

```sh
claude mcp add --transport http ui-lab http://localhost:4000/mcp
```

**Cursor.** Add to `.cursor/mcp.json` in your app:

```json
{ "mcpServers": { "ui-lab": { "url": "http://localhost:4000/mcp" } } }
```

**VS Code.** Add to `.mcp.json` at your app's root:

```json
{
  "mcpServers": { "ui-lab": { "type": "http", "url": "http://localhost:4000/mcp", "tools": ["*"] } }
}
```

**Codex.** Add to `.codex/config.toml` in your app, once the project is trusted:

```toml
[mcp_servers.ui-lab]
url = "http://localhost:4000/mcp"
```

**Others.** Add a Streamable HTTP server with the URL above.

### What the server offers

| Tool              | Returns                                                  |
| ----------------- | -------------------------------------------------------- |
| `list_components` | Each component, experimented or wrapper only             |
| `get_component`   | Its files and packages, plus its experiment if any       |
| `get_setup`       | The requirements, styles and helpers every one relies on |

The `add_component` prompt asks the agent to add a component to your app and check it. See [the server's README](apps/site/src/lib/mcp/README.md).

## Built with

[Vite+](https://viteplus.dev) (`vp`) is the one toolchain for the whole repo, configured in [`vite.config.ts`](vite.config.ts):

| Task                 | Under Vite+                                                                    |
| -------------------- | ------------------------------------------------------------------------------ |
| Packages and tasks   | [Bun](https://bun.sh) workspaces, `vp install`, `vp run`                       |
| Dev server and build | [Vite](https://vite.dev) 8 with [Rolldown](https://rolldown.rs)                |
| Tests                | [Vitest](https://vitest.dev) 5                                                 |
| Lint                 | [Oxlint](https://oxc.rs), with [Ultracite](https://www.ultracite.ai)'s presets |
| Format               | [Oxfmt](https://oxc.rs)                                                        |
| Commit hook          | `vp staged`, which runs `vp check --fix`                                       |

The app is [TanStack Start](https://tanstack.com/start) and Tailwind CSS 4, set up for Cloudflare Workers.

### Everyday commands

| Command                 | Does                         |
| ----------------------- | ---------------------------- |
| `vp check`              | Format, lint and type checks |
| `vp run site#typecheck` | TypeScript                   |
| `vp run site#test`      | Tests                        |
| `vp run site#build`     | Production build             |

## Join in

Tried something that behaves oddly? Built an experiment for a component we haven't covered? Open an issue or a pull request: [CONTRIBUTING.md](CONTRIBUTING.md) gets you started, and [AGENTS.md](AGENTS.md) does the same for your coding agent.

UI Lab is a community project, separate from ui-sdk and Vercel. For how a component works, the [ui-sdk docs](https://ui-sdk.dev/docs) are the reference.

## License

[Apache License 2.0](LICENSE). Product names and logos shown in the app belong to their owners.

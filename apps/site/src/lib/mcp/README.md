# MCP server

`/mcp` lets a coding agent copy a component from the lab into another app. The home page
shows how to connect Claude Code, Cursor, VS Code, Codex and others. With Claude Code, while
the dev server runs:

```sh
claude mcp add --transport http ui-lab http://localhost:4000/mcp
```

| Tool              | Returns                                                  |
| ----------------- | -------------------------------------------------------- |
| `list_components` | Each component, experimented or wrapper only             |
| `get_component`   | Its files and packages, plus its experiment if any       |
| `get_setup`       | The requirements, styles and helpers every one relies on |

| Prompt          | Asks the agent to                                     |
| --------------- | ----------------------------------------------------- |
| `add_component` | Add a component to the app it works in, then check it |

In Claude Code the prompt is the `/mcp__ui-lab__add_component` command.

## Files

| File            | Holds                                                       |
| --------------- | ----------------------------------------------------------- |
| `server.ts`     | Everything the server offers, and what it tells every agent |
| `tools.ts`      | The tools                                                   |
| `prompts.ts`    | The prompts                                                 |
| `validation.ts` | Input schemas, and the checks against the catalog           |
| `catalog.ts`    | What the lab holds: components, source files and packages   |
| `documents.ts`  | The Markdown the tools answer with                          |
| `framework.ts`  | `defineTool`, `definePrompt` and the HTTP handler           |
| `overview.ts`   | What the home page shows of the server                      |

`framework.ts` knows nothing about the lab. The catalog reads the real files of
`components/`, `lib/` and `styles/`, so there is no copy to keep up to date.

## Add a tool or a prompt

1. Define it in `tools.ts` with `defineTool`, or in `prompts.ts` with `definePrompt`.
   `run` returns Markdown, or throws an `Error` whose message tells the agent what to fix.
2. Put its input schemas and checks in `validation.ts`.
3. Add it to `features` in `server.ts`. The home page lists it from there.
4. Test it in `server.test.ts`.

Tools are announced as read-only. One that writes needs its own annotations in
`framework.ts`, and an answer to who may call it.

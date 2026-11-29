# Lab

One experiment per ui-sdk component, at `/lab/<id>`.

## Folders

| Folder         | Holds                                             |
| -------------- | ------------------------------------------------- |
| `agent/`       | The bridge, its permissions and what it reports   |
| `console/`     | `act()` and `query()`, their examples and history |
| `inspector/`   | The right sidebar: settings, snapshot and code    |
| `panel/`       | The bottom panel and its journal                  |
| `experiments/` | One folder per component                          |

The page itself is `layout.tsx`, with the left sidebar, header and bench beside it.

`context.tsx` holds the lab's state. `LabProvider` is the only place that knows where it
comes from (the URL, the bridge); every part reads `state`, `actions` and `meta` with
`useLab()` instead of receiving them as props.

## Add an experiment

1. Create `experiments/<id>/` with:
   - `<id>.bench.tsx`: the component shown in the centre. Call `onChange(details)` from
     its change callback.
   - `<id>.code.ts`: a function of the settings that returns the component as an app would
     write it.
   - `index.tsx`: the `Experiment` (see `types.ts`), with its `controls`, which arrive as
     `settings` and each take a one-line `description`, and its `examples` for the console
     menu: a `description`, with `steps` for `act()` or `query` for `query()`. Its `notes`
     state what its tests verify, and `browserNotes` what you checked by hand in a browser
     because jsdom can't, like `inert`.
   - `<id>.test.tsx`: copy `experiments/select/select.test.tsx` and adapt it.
2. Add it to `experiments/index.ts`.

`.bench.tsx` is also the name Vitest gives to benchmarks. `bun run test` ignores these
files; `vp test bench` would pick them up and find nothing to measure.

The agent sees only the bench. Mark anything else you add to the page with `data-agent-hidden`.

## MCP server

A coding agent can copy a component from the lab into another app. A new experiment shows
up there with its code, notes and examples. See [`../lib/mcp`](../lib/mcp/README.md).

## Commands

Run from `apps/site`:

| Command             | Does                          |
| ------------------- | ----------------------------- |
| `bun run dev`       | Starts the app on port 4000   |
| `bun run test`      | Runs the tests                |
| `bun run typecheck` | Checks types                  |
| `bun run check`     | Format, lint, types and tests |

## Shortcuts

`mod` is ⌘ on Apple platforms and Ctrl elsewhere. A key without `mod` does nothing while someone
types in a field, or in an open list or menu, where a letter picks an option
(`lib/outside-typeahead.ts`).

| Keys        | Does                      |
| ----------- | ------------------------- |
| `mod+b`     | Toggles the left sidebar  |
| `o`         | Toggles the right sidebar |
| `mod+j`     | Toggles the bottom panel  |
| `mod+enter` | Runs the console input    |
| `d`         | Toggles the theme         |
| `shift+r`   | Turns every switch off    |

Every action button shows its tooltip, with its keys when it has some: wrap it in `Hint`
(`components/layout/hint.tsx`) and bind the keys with `useShortcut`.

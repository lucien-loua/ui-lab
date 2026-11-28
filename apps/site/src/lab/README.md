# Lab

One experiment per ui-sdk component, at `/lab/<id>`.

## Folders

| Folder         | Holds                                             |
| -------------- | ------------------------------------------------- |
| `agent/`       | The bridge, its permissions and what it reports   |
| `console/`     | `act()` and `query()`, their examples and history |
| `inspector/`   | The right sidebar: settings, snapshot and code    |
| `panel/`       | The bottom panel and its journal                  |
| `experiments/` | One file per component                            |

The page itself is `lab.tsx`, with the left sidebar, header and bench beside it.

`context.tsx` holds the lab's state. `LabProvider` is the only place that knows where it
comes from (the URL, the bridge); every part reads `state`, `actions` and `meta` with
`useLab()` instead of receiving them as props.

## Add an experiment

1. Create `experiments/<id>.tsx` and export an `Experiment` (see `types.ts`):
   - `Bench` renders the component. Call `onChange(details)` from its change callback.
   - `controls` lists the switches, each with a one-line `description`. They arrive as `settings`.
   - `examples` fills the console menu: a `description`, with `steps` for `act()` or `query` for `query()`.
   - `code(settings)` returns the component as an app would write it.
2. Add it to `experiments/index.ts`.
3. Copy `experiments/select.test.tsx` and adapt it.

The agent sees only the bench. Mark anything else you add to the page with `data-agent-hidden`.

## Commands

Run from `apps/site`:

| Command             | Does                          |
| ------------------- | ----------------------------- |
| `bun run dev`       | Starts the app on port 4000   |
| `bun run test`      | Runs the tests                |
| `bun run typecheck` | Checks types                  |
| `bun run check`     | Format, lint, types and tests |

## Shortcuts

`mod` is ⌘ on Apple platforms and Ctrl elsewhere.

| Keys        | Does                      |
| ----------- | ------------------------- |
| `mod+b`     | Toggles the left sidebar  |
| `mod+alt+b` | Toggles the right sidebar |
| `mod+j`     | Toggles the bottom panel  |
| `mod+enter` | Runs the console input    |
| `mod+alt+t` | Toggles dark mode         |
| `mod+alt+r` | Turns every switch off    |

Every action button shows its tooltip, with its keys when it has some: wrap it in `Hint`
(`components/layout/hint.tsx`) and bind the keys with `useShortcut`.

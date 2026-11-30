# Lab

One experiment per ui-sdk component, at `/lab/<id>`.

## Folders

| Folder                | Holds                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `elements/`           | The shell, which assembles the zones, the header, and the not-found and error pages            |
| `elements/bench/`     | The component under test, and the agent's question over it                                     |
| `elements/console/`   | The bottom panel: `act()` and `query()` with their history, and the journal                    |
| `elements/explorer/`  | The left sidebar: the experiments                                                              |
| `elements/inspector/` | The right sidebar: settings, snapshot and code                                                 |
| `lib/`                | `wait`, the settings every experiment has, the width's limits, what stays usable under a modal |
| `agent/`              | The bridge, its permissions and what it reports                                                |
| `experiments/`        | One folder per component                                                                       |

In `console/` and `inspector/`, each view has a folder with an `index.tsx`, its parts sit beside it, and
`shared/` holds what several views of that module use. The runner's own state is in `console/runner/context.tsx`.

`context.tsx` holds the lab's state. `LabProvider` is the only place that knows where it
comes from (the URL, the bridge); every part reads `state`, `actions` and `meta` with
`useLab()` instead of receiving them as props.

## Where state lives

| State                                                         | Place                           | Why                              |
| ------------------------------------------------------------- | ------------------------------- | -------------------------------- |
| What someone else should see: settings, width, tabs, policy   | The link (`lib/search.ts`)      | Survives a reload, can be shared |
| What a person prefers: theme, coding agent, panel sizes       | Storage or a cookie             | Theirs, on every page            |
| What a person did: past runs                                  | `localStorage`, per experiment  | Too long for a link              |
| What is happening now: a run, a question, the journal, drafts | Memory, in one explicit machine | Means nothing after a reload     |

| In the link | Values                                | On the way to another component |
| ----------- | ------------------------------------- | ------------------------------- |
| `on`        | Control keys, separated by commas     | Dropped                         |
| `width`     | 120 to 960                            | Dropped                         |
| `tab`       | `settings` (default), `agent`, `code` | Kept                            |
| `panel`     | `console` (default), `journal`        | Kept                            |
| `mode`      | `act` (default), `query`              | Kept                            |
| `policy`    | `allow` (default), `ask`, `refuse`    | Kept                            |

A default is left out of the link, and an unknown value reads as the default. `readSearch` returns
every key, since TanStack Router hands the page the raw value of a key it omits.

The machines: `agent/approvals.ts` (one question at a time, each settled once),
`console/runner/transitions.ts` (idle, running or rejected) and the save of `components/ui/switch.tsx`
(idle, saving, showing, or saved but not shown yet).

A bench whose state starts from a setting is keyed by that setting, around all its state, not around
the ui-sdk part alone: `MeterBench` renders `StorageUsed` with a `key`. `test/bench-settings.test.tsx`
checks that a setting turned on later reads the same as one that was on from the start.

## Add an experiment

1. Create `experiments/<id>/` with:
   - `<id>.bench.tsx`: the component shown in the centre. Call `onChange(details)` from
     its change callback.
   - `<id>.code.ts`: a function of the settings that returns the component as an app would
     write it.
   - `index.tsx`: the `Experiment` (see `types/`), with its `controls`, which arrive as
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
(`lib/site/outside-typeahead.ts`).

| Keys        | Does                      |
| ----------- | ------------------------- |
| `mod+k`     | Opens the command palette |
| `mod+b`     | Toggles the left sidebar  |
| `o`         | Toggles the right sidebar |
| `mod+j`     | Toggles the bottom panel  |
| `mod+enter` | Runs the console input    |
| `d`         | Toggles the theme         |
| `shift+r`   | Turns every switch off    |

Every action button shows its tooltip, with its keys when it has some: wrap it in `Hint`
(`components/hint.tsx`) and bind the keys with `useShortcut`.

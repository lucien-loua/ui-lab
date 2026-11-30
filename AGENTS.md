# UI Lab

UI Lab shows how each [ui-sdk](https://ui-sdk.dev) component behaves for a person and for an AI agent (`createAgent`, WebMCP), and serves those components to coding agents over MCP. It is not a documentation site.

Each experiment delivers a ready-to-use component in `apps/site/src/components/ui`, with the best UX and agent practices. Experiments come before issue reports.

This file is the single source of instructions for every coding agent. Claude Code loads it through `.claude/CLAUDE.md`; Codex, Cursor, Copilot, Gemini and others read it directly.

## Stack

Vite+ (`vp`) and Bun workspaces. Use `bun` and `vp`, never `npm`, `npx` or `pnpm`. The app is `apps/site`: TanStack Start (Vite, file routes), React 19 with React Compiler, Tailwind 4, `@ui-sdk/react` 0.1.0-beta.23, deployed to Cloudflare. The site text, the code and the docs are in English.

```
apps/site/src/
├── routes/            # index.tsx (home), lab.$component.tsx (/lab/<id>), mcp.ts
├── components/
│   ├── ui/            # the components the lab delivers, copied by the MCP server: flat, their name is their id
│   ├── primitives/    # the site's own ui-sdk primitives (`definePrimitive`): dot field, text rotator
│   ├── home/          # the home page: its title, the agent setups and the agent demo
│   ├── code/          # what shows code: block, editor, copy
│   └── *.tsx          # generic, for the whole site: command palette, sidebar, logo, theme toggle, hint
├── lab/               # the lab, a module built on components/: elements/, agent/, lib/ and experiments/ (read lab/README.md)
├── lib/
│   ├── *.ts           # the helpers components/ui imports, copied with them by the MCP server: flat
│   ├── site/          # what only the site uses: theme, SEO, highlighting, keyboard and width hooks
│   └── mcp/           # the MCP server (read its README)
└── test/              # the tests that don't belong to one experiment, like upstream.test.tsx
```

Components are grouped by what they do, two levels deep at most. In `components/`, no `shared`, `common` or `misc` folder: a generic component sits at the root of `components/`. Keep the site's own components out of `components/ui`. No test in `components/`: they are in `test/`.

## Commands

Run from `apps/site` unless noted. The dev server runs on http://localhost:4000: use the one already running instead of starting another. After adding files, a 500 means `touch apps/site/src/routes/__root.tsx` once. After a dependency change, it has to be restarted.

```sh
bun run check      # vp check src, tsc, then the tests. The expected failures are `test.fails`
bun run build
vp check --fix     # from the root: fix format and lint
vp lint            # from the root
```

- Never run two `bun run check` at once.
- Lint and format come from `vite.config.ts` at the root: Ultracite's oxlint presets, plus a `vite-plus/prefer-vite-plus-imports` rule. The `ultracite` CLI does not read that config: never run `bunx ultracite`.
- A commit runs `.vite-hooks/pre-commit` (`vp staged`, so `vp check --fix` on the staged files), whoever makes it. Never skip it with `--no-verify`. It fails on a lint error that can't be fixed automatically, so stage files that pass.
- The format hook in `.claude/` only formats a file after an edit, with the same `vp`.
- Lint fixes by `vp lint --fix` are not always safe: check the diff, the types and the tests after it. `--fix-dangerously` has dropped calls from the code: don't use it.

## Code standards

What the lint enforces, and how the code is written. Write it this way the first time.

**Functions and React**

- Functions are arrow functions assigned to `const`, defined above where they're used. Components too.
- React 19: `use()` instead of `useContext`, `ref` as a prop, no `forwardRef`.
- State that lives outside React (`localStorage`, `matchMedia`, a class on `<html>`) is read with `useSyncExternalStore`, not with an effect that calls `setState`. Keep a fallback in memory when storage is blocked.
- A value created once per mounted component, like a ui-sdk controller, is `useMemo(() => create(), [])`. Not `useState` without a setter, not a ref read during render.
- React Compiler skips what it can't compile: no `try ... finally` in a component or hook, no writes to a hook argument. Write a ref in a plain function outside the hook, as `lib/use-merged-ref.ts` does.
- A JSX handler is an inline arrow, `onClick={() => { actions.close(); }}`, not a named member (`onClick={actions.close}`).
- An effect returns a cleanup function every time or never.
- Use the element that says what it is, not a role: `<section>`, `<header>`, `<fieldset>` with a `<legend>`, `<output>`. For a ui-sdk part, `render={<section />}`.

**Types and conditions**

- No `as` assertion and no `!`. Narrow with a type guard or validate with zod: anything read from `localStorage`, JSON or a request is `unknown` until a schema has parsed it.
- Conditions are explicit: `value !== undefined`, `value === null`, `text !== ""`. No `if (!value)` or `value && <X />` on a nullable string, number or boolean. A branch that handles `0` or `""` differently says so.
- A callback typed to return nothing has a block body. No `void` operator, no `async` function where a `void` function is expected.
- Declare a function's return type when it can return a value or a promise.

**Async**

- `await` in an `async` function, with `try/catch` around the one call that can fail. No `.then(a, b)`, no floating promise, no `new Promise`: use `Promise.withResolvers()` (see `lab/lib/wait.ts`).
- An event handler that runs a promise is `async () => { await run(); }`.

**Code style**

- Regular expressions have the `u` flag and named groups. Use `toSorted()`, not `sort()`.
- Import a component from the module that defines it. Don't re-export a part you don't use.
- `cx` (`lib/cx.ts`) for the `className` of a ui-sdk part, which may be a function of its state. `cn` for a plain element.
- Tailwind classes are the canonical ones the editor suggests, like `inset-e-3` and `scrollbar-none`.
- TanStack: `notFound({ throw: true })` in a loader, `scripts` and `styles` in `head()` for inline code, never `dangerouslySetInnerHTML`.
- To edit code containing backticks and `$`, use the Edit tool.

**Tests** (Vitest, imported from `vite-plus/test`)

- Write `it`, not `test`. Put an awaited result in a variable before reading a member of it. Assert with `toStrictEqual`.
- Check an agent's result with `toStrictEqual(expect.objectContaining({ ok: true }))`: a failure then shows the agent's error. `toMatchObject` hides it.
- `prefer-to-be-truthy` and `prefer-to-be-falsy` are off in tests, on purpose: assert the exact boolean.

## Start an experiment

1. Read `apps/site/src/lab/README.md`: an experiment is a folder in `lab/experiments/<id>/` with a bench, a code generator, an index, a test, and a line in `experiments/index.ts`. The `add-experiment` skill has the steps.
2. Read the ui-sdk skill (in `apps/site/node_modules/@ui-sdk/core/skills`) and the docs installed in `apps/site/node_modules/@ui-sdk/react/docs` before inventing a pattern. Report where the library or its docs fall short.
3. Probe what the agent does first with a temporary test: unknown values, wrong type, disabled, readOnly, cancel. Confirm with ui-sdk alone before calling something a defect, and give it a tick before concluding an element is missing.
4. jsdom lies about what is hidden (`hidden`, `inert`, `keepMounted` content). Check in Chrome with a minimal ui-sdk-only page before concluding a defect.
5. Never wrap agent calls in React's `act()` to probe a menu: it blocks rendering.
6. Protect defects in the wrapper: cancel an agent's change by filtering on `details.source === "agent"`, not on the reason `imperative`. Put the issue link next to the workaround.
7. `notes` are what the jsdom tests verify. `browserNotes` are what was verified by hand in a browser. Write nothing that was not measured or seen.
8. An `Example` has a `settings` field: the example must work on its own. Anything the agent must verify goes in a named field (`lab/experiments/result.tsx`). `BenchProps.confirm` is `data-agent-confirm` on the one control the agent changes.

## Style

- Tokens are shadcn preset b3XobEm21z (base-lyra): radius 0, Geist Mono, headings in `font-heading`. Never edit or add a token in `styles/global.css`: change the classes.
- No rounding, except Avatar, Radio and round crops.
- Edges are `inset-ring` with `border border-transparent` and `bg-clip-padding` when there is a fill. Focus: `focus-visible:inset-ring-foreground/50` plus `ring-3 ring-ring/50`. Exception, measured, for a solid fill or a 45 % edge: a solid inner line in the text or page colour.
- A control's off state is `foreground/45` (about 3:1). Targets are at least 24 px. Outline-button edge contrast (1.26:1) is a choice: do not flag it.
- Menus are `dark bg-popover/70` with a blur on the container. In a sheet: an opaque background and 44 px options. Named transitions, `ease-out`, `motion-reduce:transition-none`.
- Default sizes everywhere; neighbours share one height.
- A new behaviour goes inside the existing component as an optional prop, never in a separate component. Say what the ui-sdk docs offer first.
- A component name is searched by whole words: avoid overlapping labels.
- No comment in the code. The one exception is the issue link beside a workaround. Keep `components/ui` free of tests.

## Verify in the browser

Look at the screenshot, not only the numbers. 1438x749, including mid-animation; light, dark, RTL, 390 px, keyboard, focus at least 3:1. Use `agent-browser` with a named session (`export AGENT_BROWSER_SESSION=<name>`); the `check-in-browser` skill has the commands. For touch, a CDP connection with `Emulation.setTouchEmulationEnabled`, and a timer in the script, which can hang.

## ui-sdk issues

An issue needs a minimal reproduction in an isolated folder, a search for duplicates, and the full text shown to the person you work for. Never file or comment without their explicit yes. Only a way around `allow`, `data-agent-confirm`, `data-agent-secret` or `data-agent-hidden` goes to the maintainers privately, by email to responsible.disclosure@vercel.com. An agent changing a disabled or read-only control is a public issue, like vercel-labs/ui#469. The `report-ui-sdk-issue` skill has the steps.

## Working guidelines

- State assumptions. When several readings exist, say so instead of picking one silently.
- The minimum code that solves the problem. Touch only what the task needs, and match the style around it. Remove the imports and helpers your own change orphaned; mention unrelated dead code instead of deleting it.
- Turn the task into checks you can run (a test that reproduces it, then passes), and loop until they pass. Report each command you ran with its result, and what you couldn't check.
- One commit per subject. See `CONTRIBUTING.md`.

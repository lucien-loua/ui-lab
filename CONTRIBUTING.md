# Contributing

Contributions are under the [Apache License 2.0](LICENSE), the same as the project.

## Setup

Install [Vite+](https://viteplus.dev/guide/) (`vp`). It picks up Bun 1.4.5 from `package.json`, and needs Node 22.18 or newer. Use `vp` and `bun`, not `npm` or `pnpm`.

```sh
vp install
vp run site#dev     # http://localhost:4000
```

## Before you open a pull request

From `apps/site`:

```sh
bun run check   # format, lint, types and tests
bun run build
```

Some test files still have lint errors, so `check` currently stops before the tests. Until they're fixed, also run `bun run typecheck` and `bun run test`, and add no new errors.

From the root, `vp check --fix` fixes what it can. Committing runs it on the staged files.

Tests named `test.fails` or `it.fails` are expected to fail: each marks something ui-sdk doesn't do yet. When one starts to pass, the matching workaround can usually go.

## Add or change an experiment

Read [the lab's README](apps/site/src/lab/README.md). Two rules matter most:

- Write in `notes` only what a test verifies, and in `browserNotes` only what you saw in a browser. jsdom is wrong about hidden and inert content.
- A new behaviour goes inside the existing component, as an optional prop.

The code standards and the visual style are in [AGENTS.md](AGENTS.md). They apply to people and agents alike.

## Commits

One subject per commit, in the form `feat(site): …`, `fix(site): …`, `docs(site): …`, `test(site): …` or `chore: …`.

## ui-sdk bugs

If a component doesn't do what its ui-sdk docs say, reproduce it with ui-sdk alone, search the [existing issues](https://github.com/vercel-labs/ui/issues), then report it there and link the issue beside the workaround.

Don't report a security problem in a public issue. Send it to the library's maintainers privately.

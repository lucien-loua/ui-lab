@../AGENTS.md

## Claude Code

Everything above applies as is; this part covers only what is specific to Claude Code.

- **Skills**: the workflow skills in `.claude/skills/` load on their own when a task matches. `.agents/skills` is a symlink to them for other agents. ui-sdk ships its own skill in `apps/site/node_modules/@ui-sdk/core/skills`.
- **Format hook**: after every Edit or Write, `.claude/hooks/format.sh` formats that one file with `vp fmt`. It runs the formatter only, never the linter, so an import added before its use survives. Fix lint with `vp check --fix` at the end.
- **MCP**: the lab's own server (`ui-lab`) lists and serves the components. Do not use it to build the lab itself.

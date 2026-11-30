---
name: report-ui-sdk-issue
description: Propose a ui-sdk issue found in the lab. Use when a component does something its docs say it won't. Never files without an explicit yes on the full text.
---

# Report a ui-sdk issue

1. Confirm with ui-sdk alone, in Chrome when hidden or inert content is involved. Several early reports were wrong because jsdom lies.
2. Follow the ui-sdk skill's report steps: a minimal reproduction in an isolated folder, a search for duplicates (`gh issue list`, `gh search issues`), then the text.
3. Show the person you work for the whole text and wait for an explicit yes. Then `gh issue create`.
4. Anything that lets an agent get around `allow`, `data-agent-confirm`, `data-agent-secret` or `data-agent-hidden` is a security matter, not a public issue: say so and stop. A disabled or read-only control an agent can still change is a public issue.
5. In the lab, put the issue link beside the workaround in the wrapper, and a `test.fails` in `apps/site/src/test/upstream.test.tsx` that starts to pass when the library fixes it.

# Security

## In UI Lab

To report a vulnerability in this repository, like the MCP server or a component in `apps/site/src/components/ui`, use GitHub's private reporting: **Security**, then **Report a vulnerability**. Don't open a public issue for it.

## In ui-sdk

UI Lab is built on [ui-sdk](https://github.com/vercel-labs/ui). A vulnerability in ui-sdk goes to its maintainers, as [its security policy](https://github.com/vercel-labs/ui/security/policy) says: by email to responsible.disclosure@vercel.com.

For an agent, a vulnerability is a way around what the app relies on to keep it in check: `allow`, `data-agent-confirm`, `data-agent-secret` or `data-agent-hidden`. An agent changing a disabled or read-only control is a bug, and goes in a public issue on [vercel-labs/ui](https://github.com/vercel-labs/ui/issues), like [#469](https://github.com/vercel-labs/ui/issues/469).

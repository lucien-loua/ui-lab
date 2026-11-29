---
name: add-experiment
description: Add or change a component experiment in the UI Lab (apps/site/src/lab/experiments). Use when asked to experiment with a ui-sdk component, add it to the lab, or change what an experiment verifies.
---

# Add an experiment

1. Read `apps/site/src/lab/README.md`, then the closest existing experiment (Accordion for a panel, Dialog or Alert Dialog for a popup, Select for a value) and copy its shape: `<id>.bench.tsx`, `<id>.code.ts`, `index.tsx`, `<id>.test.tsx`, a line in `experiments/index.ts`.
2. Read the component's page in `apps/site/node_modules/@ui-sdk/react/docs/components/` and the ui-sdk skill before inventing a pattern.
3. Probe the agent first with a temporary test next to the experiment: the snapshot (`agent.snapshot()`), each action, an unknown value, a wrong type, disabled, readOnly, a canceled change. Write results to a file in the scratchpad, since vitest hides stdout on a pass. Delete the probe when done.
4. Wire the delivered component in `apps/site/src/components/ui/<name>.tsx`: put new behaviour inside it as an optional prop. Guard what ui-sdk gets wrong in the wrapper, filtering on `details.source === "agent"`, with the issue link beside it.
5. Write the tests for what the agent sees, then `notes` for what they verify. Write `browserNotes` only after checking in Chrome (see `check-in-browser`).
6. `bun run check` and `bun run build` from `apps/site`. Report each limit of the library or its docs. Don't commit unless asked.

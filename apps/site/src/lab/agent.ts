import { createAgent, type AgentAction } from "@ui-sdk/react/agent";

type Allow = (step: AgentAction, signal: AbortSignal) => boolean | Promise<boolean>;

let allow: Allow = () => false;
let agent: ReturnType<typeof createAgent> | undefined;

// The bridge has no destroy, so the page keeps one and swaps what decides each step.
function getAgent() {
  agent ??= createAgent({ allow: (step, { signal }) => allow(step, signal) });
  return agent;
}

function setAllow(next: Allow) {
  allow = next;
}

export { getAgent, setAllow };

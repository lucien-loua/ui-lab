import { createAgent } from "@ui-sdk/react/agent";
import type { AgentAction } from "@ui-sdk/react/agent";

type Allow = (step: AgentAction, signal: AbortSignal) => boolean | Promise<boolean>;

let allow: Allow = () => false;
let agent: ReturnType<typeof createAgent> | undefined;

const getAgent = () => {
  agent ??= createAgent({
    allow: (step, { signal }): boolean | Promise<boolean> => allow(step, signal),
  });
  return agent;
};

const setAllow = (next: Allow) => {
  allow = next;
};

export { getAgent, setAllow };

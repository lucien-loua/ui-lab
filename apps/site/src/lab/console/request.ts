import type { AgentStep } from "@ui-sdk/react/agent";
import { z } from "zod";
import type { Mode, Query } from "@/lab/console/runs";

type Request = { kind: "act"; steps: AgentStep[] } | { kind: "query"; query: Query };

const stepsSchema = z.array(
  z.object({ ref: z.string(), action: z.string(), args: z.array(z.unknown()).optional() }),
);

const querySchema = z.object({
  text: z.string().optional(),
  within: z.string().optional(),
  kind: z.string().optional(),
  closed: z.boolean().optional(),
  from: z.number().optional(),
});

// What was typed is untrusted JSON. Values the agent has to judge, like an unknown item or the
// wrong type of argument, pass: only the shape of the request is checked here.
const readRequest = (mode: Mode, input: unknown): { request: Request } | { problem: string } => {
  if (mode === "act") {
    const steps = stepsSchema.safeParse(input);
    return steps.success
      ? { request: { kind: "act", steps: steps.data } }
      : { problem: z.prettifyError(steps.error) };
  }
  const query = querySchema.safeParse(input);
  return query.success
    ? { request: { kind: "query", query: query.data } }
    : { problem: z.prettifyError(query.error) };
};

export { readRequest };
export type { Request };

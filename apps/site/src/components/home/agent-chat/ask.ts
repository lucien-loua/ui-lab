import { getAgent } from "@/lab/agent/bridge";
import { describeAct, describeCall, describeQuery } from "@/components/home/agent-chat/describe";
import type { Example } from "@/lab/types";

interface Outcome {
  ok: boolean;
  call: string;
  reply: string;
  result: unknown;
  ms: number;
}

const elapsed = (start: number) => Math.max(1, Math.round(performance.now() - start));

const ask = async (example: Example, signal: AbortSignal): Promise<Outcome> => {
  const call = describeCall(example);
  const start = performance.now();
  try {
    if ("steps" in example) {
      const result = await getAgent().act({ steps: example.steps }, { signal });
      return { ok: result.ok, call, reply: describeAct(result), result, ms: elapsed(start) };
    }
    const result = await getAgent().query(example.query);
    return {
      ok: !("error" in result),
      call,
      reply: describeQuery(result),
      result,
      ms: elapsed(start),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The bridge refused this call.";
    return {
      ok: false,
      call,
      reply: `That didn’t work. ${message}`,
      result: { error: message },
      ms: elapsed(start),
    };
  }
};

export { ask };
export type { Outcome };

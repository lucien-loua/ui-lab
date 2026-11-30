import type { getAgent } from "@/lab/agent/bridge";
import type { Example } from "@/lab/types";

type Agent = ReturnType<typeof getAgent>;
type ActResult = Awaited<ReturnType<Agent["act"]>>;
type QueryResult = Awaited<ReturnType<Agent["query"]>>;

const show = (value: unknown) => JSON.stringify(value);

const nameOf = (component: { label?: string; component: string }) =>
  component.label ?? component.component;

const describeCall = (example: Example) => {
  if ("steps" in example) {
    return example.steps
      .map((step) => `${step.ref}.${step.action}(${(step.args ?? []).map(show).join(", ")})`)
      .join(" → ");
  }
  return `query(${show(example.query)})`;
};

const describeAct = (result: ActResult) => {
  if (result.error !== undefined) {
    return `That didn’t work. ${result.error.message}`;
  }
  const changes = result.steps.flatMap((step) => step.changes ?? []);
  if (changes.length > 0) {
    return changes
      .map((change) => `Set ${nameOf(change)} ${change.key} to ${show(change.value)}.`)
      .join(" ");
  }
  if (result.open !== undefined && result.open.length > 0) {
    return `Opened ${result.open.map(nameOf).join(", ")}.`;
  }
  return "Done.";
};

const describeQuery = (result: QueryResult) => {
  if ("error" in result) {
    return `Nothing matched. ${result.error}`;
  }
  const count = result.length === 1 ? "1 component" : `${result.length} components`;
  return `Found ${count}: ${result.slice(0, 3).map(nameOf).join(", ")}.`;
};

export { describeAct, describeCall, describeQuery };

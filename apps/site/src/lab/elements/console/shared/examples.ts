import type { Mode } from "@/lab/elements/console/shared/runs";
import type { Example } from "@/lab/types";

const format = (example: Example) =>
  JSON.stringify("steps" in example ? example.steps : example.query, null, 2);

const modeOf = (example: Example): Mode => ("steps" in example ? "act" : "query");

const firstSource = (examples: Example[], mode: Mode) => {
  const example = examples.find((item) => modeOf(item) === mode);
  return example ? format(example) : "";
};

export { firstSource, format, modeOf };

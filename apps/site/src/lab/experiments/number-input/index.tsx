import { lazy } from "react";
import type { Experiment } from "@/lab/types";
import { numberInputCode } from "@/lab/experiments/number-input/number-input.code";

const set = (value: unknown) => [{ ref: "Seats", action: "setValue", args: [value] }];

const numberInput: Experiment = {
  id: "number-input",
  name: "Number Input",
  confirm: "Changes the seats",
  controls: [
    { key: "step", label: "step={5}", description: "Steps of 5, counted from min." },
    { key: "unbounded", label: "no min or max", description: "Takes any number." },
    { key: "disabled", label: "disabled", description: "Can't be focused or changed." },
    { key: "readOnly", label: "readOnly", description: "Keeps its value and refuses changes." },
  ],
  examples: [
    { label: "Set 12", description: "Sets a number in range.", steps: set(12) },
    { label: "Set 25", description: "Asks for more than the maximum.", steps: set(25) },
    { label: 'Set "9 days"', description: "Text that starts with a number.", steps: set("9 days") },
    { label: 'Set "1,499.5"', description: "Grouped digits.", steps: set("1,499.5") },
    { label: "Set 7.5", description: "A number between two steps.", steps: set(7.5) },
    { label: "Empty it", description: "Sets null.", steps: set(null) },
    {
      label: "Increment",
      description: "Steps up once.",
      steps: [{ ref: "Seats", action: "increment" }],
    },
    {
      label: "Increment at the maximum",
      description: "Sets 20, then steps up.",
      steps: [...set(20), { ref: "Seats", action: "increment" }],
    },
    { label: "Read it", description: "Finds it by its label.", query: { text: "Seats" } },
  ],
  notes: [
    "An agent sees one component, with `value`, `min`, `max` and `step`, and the actions `setValue`, `increment` and `decrement`. The step buttons aren't components of their own.",
    "`setValue` outside `min` and `max` fails and changes nothing, with a message giving the range.",
    'Text that starts with a number, like "9 days", sets that number. Grouped digits like "1,499.5" and text like "abc" fail with "takes a number", which names the component by its ref, not its label.',
    "A number between steps fails the step, but the value still moves to the nearest step and `onValueChange` runs. Steps count from `min`: with min 1 and step 5, 10 becomes 11.",
    "`increment` at the maximum fails with `changed nothing`.",
    "`setValue` with `null` empties it. Disabled or read-only, it takes no action.",
    "The scrub area, a drag with the pointer, isn't part of this experiment: an agent can't use it, so the lab hasn't tried it.",
  ],
  code: numberInputCode,
  Bench: lazy(async () => {
    const bench = await import("@/lab/experiments/number-input/number-input.bench");
    return { default: bench.NumberInputBench };
  }),
};

export { numberInput };

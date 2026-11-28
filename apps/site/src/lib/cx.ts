import { cn } from "cn";

// ui-sdk parts also accept a function of their state as className.
function cx<State>(
  base: string,
  className: string | ((state: State) => string | undefined) | undefined,
) {
  return typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className);
}

export { cx };

import { cn } from "cn";

// ui-sdk parts also accept a function of their state as className. An element that only takes a
// string uses `cn`.
const cx = <State>(base: string, className?: string | ((state: State) => string | undefined)) =>
  typeof className === "function"
    ? (state: State) => cn(base, className(state))
    : cn(base, className);

export { cx };

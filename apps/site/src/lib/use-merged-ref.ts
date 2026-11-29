import { useCallback } from "react";

const isCleanup = (value: unknown): value is () => void => typeof value === "function";

// Outside the hook: a ref is only written to, and React Compiler reads a write inside it as a
// mutation of the hook's argument.
const assign = <T>(ref: React.Ref<T> | undefined, value: T | null): unknown => {
  if (typeof ref === "function") {
    return ref(value);
  }
  if (ref !== null && ref !== undefined) {
    ref.current = value;
  }
  return undefined;
};

const merge = <T>(ref: React.Ref<T> | undefined, own: (node: T) => unknown, node: T) => {
  const release = own(node);
  const cleanup = assign(ref, node);
  return () => {
    if (isCleanup(release)) {
      release();
    }
    if (isCleanup(cleanup)) {
      cleanup();
    } else {
      assign(ref, null);
    }
  };
};

// Hands the node to a wrapper and to the app's own ref, once per node and not on every render,
// as `useImperativeHandle` without dependencies would. `own` must be stable, and may return a
// function to run when the node goes away.
const useMergedRef = <T>(ref: React.Ref<T> | undefined, own: (node: T) => unknown) =>
  useCallback((node: T | null) => (node === null ? undefined : merge(ref, own, node)), [ref, own]);

export { useMergedRef };

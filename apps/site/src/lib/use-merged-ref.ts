import { useCallback } from "react";

// Hands the node to a wrapper and to the app's own ref, once per node and not on every render,
// as `useImperativeHandle` without dependencies would. `own` must be stable.
function useMergedRef<T>(ref: React.Ref<T> | undefined, own: (node: T) => (() => void) | void) {
  return useCallback(
    (node: T | null) => {
      if (!node) return;
      const release = own(node);
      let cleanup: unknown;
      if (typeof ref === "function") cleanup = ref(node);
      else if (ref) ref.current = node;
      return () => {
        release?.();
        if (typeof cleanup === "function") (cleanup as () => void)();
        else if (typeof ref === "function") void ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref, own],
  );
}

export { useMergedRef };

import { createContext, use, useCallback, useState } from "react";
import { useMergedRef } from "@/lib/use-merged-ref";

type OpenDetails = { source: string; cancel: () => void };

const isOff = (trigger: HTMLElement) =>
  trigger.matches(':disabled, [aria-disabled="true"], [data-disabled]');

// ui-sdk lets an agent's `setOpen` open what only a disabled trigger leads to, then use what's
// inside. One guard per component, so a trigger never counts for another component's root.
function createTriggerGuard() {
  const Triggers = createContext<Set<HTMLElement> | null>(null);

  // A trigger connected through a controller belongs elsewhere, wherever it renders.
  function useTrigger<T extends HTMLElement>(ref: React.Ref<T> | undefined, outside: boolean) {
    const triggers = use(Triggers);
    const register = useCallback(
      (trigger: T) => {
        if (outside) return;
        triggers?.add(trigger);
        return () => void triggers?.delete(trigger);
      },
      [triggers, outside],
    );
    return useMergedRef(ref, register);
  }

  function useGuard() {
    const [triggers] = useState(() => new Set<HTMLElement>());
    const guard =
      <Details extends OpenDetails>(onOpenChange?: (open: boolean, details: Details) => void) =>
      (open: boolean, details: Details) => {
        const locked = triggers.size > 0 && [...triggers].every(isOff);
        if (details.source === "agent" && open && locked) {
          details.cancel();
          return;
        }
        onOpenChange?.(open, details);
      };
    return { triggers, guard };
  }

  return { Triggers, useTrigger, useGuard };
}

export { createTriggerGuard };

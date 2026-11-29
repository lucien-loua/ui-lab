import { createContext, use, useCallback, useMemo } from "react";
import { useMergedRef } from "@/lib/use-merged-ref";

interface OpenDetails {
  source: string;
  cancel: () => void;
}

const isOff = (trigger: HTMLElement) =>
  trigger.matches(':disabled, [aria-disabled="true"], [data-disabled]');

const track = (triggers: Set<HTMLElement> | null, trigger: HTMLElement) => {
  triggers?.add(trigger);
  return () => {
    triggers?.delete(trigger);
  };
};

const useGuard = () => {
  const triggers = useMemo(() => new Set<HTMLElement>(), []);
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
};

// ui-sdk lets an agent's `setOpen` open what only a disabled trigger leads to, then use what's
// inside. One guard per component, so a trigger never counts for another component's root.
const createTriggerGuard = () => {
  const Triggers = createContext<Set<HTMLElement> | null>(null);

  // A trigger connected through a controller belongs elsewhere, wherever it renders.
  const useTrigger = <T extends HTMLElement>(ref: React.Ref<T> | undefined, outside: boolean) => {
    const triggers = use(Triggers);
    const register = useCallback(
      (trigger: T) => (outside ? undefined : track(triggers, trigger)),
      [triggers, outside],
    );
    return useMergedRef(ref, register);
  };

  return { Triggers, useTrigger, useGuard };
};

export { createTriggerGuard };

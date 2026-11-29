import { definePrimitive } from "@ui-sdk/core";

interface TextRotatorOptions {
  // How many phrases there are.
  count?: number;
  // How long each phrase shows, in milliseconds.
  interval?: number;
}

type Phase = "active" | "leaving" | "waiting";

const phaseOf = (state: { index: number; previous: number }, index: number): Phase => {
  if (index === state.index) {
    return "active";
  }
  return index === state.previous ? "leaving" : "waiting";
};

const rotate = (element: Element, interval: number, next: () => void) => {
  let held = false;
  const hold = () => {
    held = true;
  };
  const release = () => {
    held = false;
  };
  const timer = setInterval(() => {
    if (held || document.hidden) {
      return;
    }
    next();
  }, interval);
  element.addEventListener("pointerenter", hold);
  element.addEventListener("pointerleave", release);
  return () => {
    clearInterval(timer);
    element.removeEventListener("pointerenter", hold);
    element.removeEventListener("pointerleave", release);
  };
};

// Shows one phrase at a time. It holds while the pointer is over it or the tab is hidden, and
// doesn't start for anyone who asked for less motion.
const textRotator = definePrimitive({
  name: "text-rotator",
  options: { count: "number", interval: "number" },
  state: (_options: TextRotatorOptions) => ({ index: 0, previous: -1 }),
  api: (context) => ({
    next: () => {
      const { count = 0 } = context.options();
      const { index } = context.store.get();
      if (count > 1) {
        context.store.set({ index: (index + 1) % count, previous: index });
      }
    },
    interval: () => context.options().interval ?? 2500,
  }),
  agent: { actions: [] },
  slots: (slot) => ({
    root: slot({
      bind: (element, part) =>
        matchMedia("(prefers-reduced-motion: reduce)").matches
          ? undefined
          : rotate(element, part.api.interval(), () => {
              part.api.next();
            }),
    }),
    item: slot<{ index: number }>({
      props: { index: "number" },
      attrs: (state, part) => ({ "data-phase": phaseOf(state, part.props.index) }),
    }),
  }),
});

export { textRotator };

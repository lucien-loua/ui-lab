import { useEffect } from "react";

const scrollKeys = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);

const useKeyboardScroll = (scroller: React.RefObject<HTMLElement | null>) => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        document.activeElement === document.body &&
        !event.defaultPrevented &&
        scrollKeys.has(event.key)
      ) {
        scroller.current?.focus({ preventScroll: true });
      }
    };
    addEventListener("keydown", onKeyDown);
    return () => {
      removeEventListener("keydown", onKeyDown);
    };
  }, [scroller]);
};

export { useKeyboardScroll };

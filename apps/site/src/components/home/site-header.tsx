import { useEffect, useState } from "react";

// Below this the header is always shown: it's where it sits before any scrolling.
const top = 56;
// A small move down hides it, and it takes a deliberate move up to bring it back.
const downBy = 8;
const upBy = 120;

const useHiddenOnScroll = () => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    // Where the page last changed direction.
    let turn = last;
    let down = true;
    const onScroll = () => {
      const y = window.scrollY;
      if (y !== last && y > last !== down) {
        down = y > last;
        turn = last;
      }
      last = y;
      if (y < top || (!down && turn - y > upBy)) {
        setHidden(false);
      } else if (down && y - turn > downBy) {
        setHidden(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);
  return hidden;
};

// Always on screen on wide viewports. On narrow ones it gets out of the way while the page
// scrolls down, and comes back for a keyboard that tabs into it.
const SiteHeader = ({ children }: { children: React.ReactNode }) => {
  const hidden = useHiddenOnScroll();
  return (
    <header
      data-agent-hidden
      data-hidden={hidden ? "" : undefined}
      className="sticky top-0 z-10 border-b bg-background transition-[translate] duration-200 ease-out motion-reduce:transition-none max-lg:data-hidden:-translate-y-full max-lg:data-hidden:focus-within:translate-y-0"
    >
      {children}
    </header>
  );
};

export { SiteHeader };

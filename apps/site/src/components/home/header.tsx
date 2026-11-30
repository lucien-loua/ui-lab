import { useEffect, useState } from "react";

const top = 56;
const downBy = 8;
const upBy = 120;

const useHiddenOnScroll = () => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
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

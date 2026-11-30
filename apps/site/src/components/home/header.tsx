import { useRef, useState } from "react";

const top = 56;
const downBy = 8;
const upBy = 120;

const useHiddenOnScroll = () => {
  const [hidden, setHidden] = useState(false);
  const track = useRef({ last: 0, turn: 0, down: true });
  const onScroll = (event: React.UIEvent<HTMLElement>) => {
    const state = track.current;
    const y = event.currentTarget.scrollTop;
    if (y !== state.last && y > state.last !== state.down) {
      state.down = y > state.last;
      state.turn = state.last;
    }
    state.last = y;
    if (y < top || (!state.down && state.turn - y > upBy)) {
      setHidden(false);
    } else if (state.down && y - state.turn > downBy) {
      setHidden(true);
    }
  };
  return { hidden, onScroll };
};

const SiteHeader = ({ hidden, children }: { hidden: boolean; children: React.ReactNode }) => (
  <header
    data-agent-hidden
    data-hidden={hidden ? "" : undefined}
    className="z-10 shrink-0 border-b bg-background transition-[translate] duration-200 ease-out motion-reduce:transition-none max-lg:absolute max-lg:inset-x-0 max-lg:top-0 max-lg:data-hidden:-translate-y-full max-lg:data-hidden:focus-within:translate-y-0"
  >
    {children}
  </header>
);

export { SiteHeader, useHiddenOnScroll };

import { createContext, useContext, useEffect, useRef } from 'react';

// Whether the game being played is waiting behind one of Armin's cards or the 3-2-1.
export const PlayContext = createContext({ paused: false });
// From GamePage to the game's PlayGate (HowTo.jsx): `setGate` hands up what opens its cards, for the buttons above the
// game (null while there is no game, as in Group Sort's mode picker); `restart` starts a new run.
export const GateContext = createContext({ setGate: () => {}, restart: () => {} });
export const usePlay = () => useContext(PlayContext);

// For a game that keeps its own clock from a start time `s.t0`: the wait is added to t0, so it costs no time.
// Returns a ref that is true while the game waits.
export function usePausedClock(s) {
  const { paused } = usePlay();
  const ref = useRef(paused);
  ref.current = paused;
  useEffect(() => {
    if (!paused) return undefined;
    const from = performance.now();
    return () => {
      if (s.t0 != null) s.t0 += performance.now() - Math.max(from, s.t0);
    };
  }, [paused, s]);
  return ref;
}

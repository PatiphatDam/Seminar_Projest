import { createContext, useContext, useMemo, useRef, useState } from 'react';
import { Armin } from './Armin.jsx';
import { isMuted, play, setMuted, vibrate } from './sound.js';

// Game juice shared by every game: confetti, floating points, sound, vibration and Armin's speech.
const ApiContext = createContext(null);
const StateContext = createContext(null);

export const CONFETTI = ['#14b8a6', '#f472b6', '#fbbf24', '#34d399', '#60a5fa', '#fb7185'];
export const GOLD = ['#fbbf24', '#f59e0b', '#fde68a', '#fff7cc'];
export const ICE = ['#7dd3fc', '#bae6fd', '#e0f2fe', '#a5b4fc'];

export function FxProvider({ children }) {
  const [items, setItems] = useState([]);
  const [speech, setSpeech] = useState({ text: '', mood: 'idle', act: null, id: 0 });
  const [muted, setMutedState] = useState(isMuted);
  const seq = useRef(0);

  const api = useMemo(() => {
    const add = (item, life) => {
      const id = ++seq.current;
      setItems((list) => [...list, { ...item, id }]);
      setTimeout(() => setItems((list) => list.filter((i) => i.id !== id)), life);
    };
    return {
      burst(x, y, count = 16, palette = CONFETTI) {
        const bits = Array.from({ length: count }, (_, k) => ({
          dx: (Math.random() - 0.5) * 260,
          dy: -40 - Math.random() * 180,
          rot: Math.random() * 720 - 360,
          color: palette[k % palette.length],
          round: Math.random() < 0.4,
        }));
        add({ kind: 'burst', x, y, bits }, 1100);
      },
      float(x, y, text, tone = 'good') {
        add({ kind: 'float', x, y, text, tone }, 1000);
      },
      centerOf(target) {
        const el = typeof target === 'string' ? document.querySelector(target) : target;
        if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      },
      // act: a move Armin plays once, then he stands still again ('point' at his first line)
      say(text, mood = 'happy', act = null) {
        setSpeech((s) => ({ text, mood, act, id: s.id + 1 }));
      },
      sound: play,
      vibrate,
      setMuted(value) {
        setMuted(value);
        setMutedState(value);
      },
    };
  }, []);

  return (
    <ApiContext.Provider value={api}>
      <StateContext.Provider value={{ speech, muted }}>
        {children}
        <div className="mg-fx-layer" aria-hidden="true">
          {items.map((it) =>
            it.kind === 'float' ? (
              <span key={it.id} className={`mg-fx-float mg-fx-float--${it.tone}`} style={{ left: it.x, top: it.y }}>
                {it.text}
              </span>
            ) : (
              <span key={it.id} className="mg-fx-burst" style={{ left: it.x, top: it.y }}>
                {it.bits.map((b, k) => (
                  <i
                    key={k}
                    style={{
                      '--dx': `${b.dx}px`,
                      '--dy': `${b.dy}px`,
                      '--rot': `${b.rot}deg`,
                      background: b.color,
                      borderRadius: b.round ? '50%' : '2px',
                    }}
                  />
                ))}
              </span>
            )
          )}
        </div>
      </StateContext.Provider>
    </ApiContext.Provider>
  );
}

export const useFx = () => useContext(ApiContext);
export const useFxState = () => useContext(StateContext);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Armin above the game, with the game's buttons. His lines have no bubble (the how-to-play card explains the game):
// only screen readers get them.
export function MascotBar({ fallback, children }) {
  const { speech } = useFxState();
  return (
    <div className="mg-mascot-bar">
      <Armin run={speech.id} mood={speech.mood} act={speech.act} className="mg-mascot-bar__mascot" />
      <p className="mg-mascot-bar__line" role="status" aria-live="polite">
        {speech.text || fallback}
      </p>
      {children}
    </div>
  );
}

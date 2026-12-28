import { useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Armin } from '../fx/Armin.jsx';
import { useFx } from '../fx/Fx.jsx';
import { useGamesConfig } from '../config.js';
import { HOWTO } from '../games/howto.js';
import { RULES } from '../games/rules.js';
import { MAX_SCORE } from '../games/meta.js';
import { mmss } from './FrameHead.jsx';
import { Lives } from './Hud.jsx';
import { GateContext, PlayContext } from './play.js';
import Ear from './Ear.jsx';

const CLIPS = import.meta.glob('../games/howto/*.webp', { eager: true, query: '?url', import: 'default' });
const clip = (name) => CLIPS[`../games/howto/${name}.webp`];

// The card's last page: how long the game lasts, the hearts and the points.
function Rules({ id }) {
  const { time, lives } = RULES[id];
  const text = HOWTO[id].rules;
  return (
    <ul className="mg-howto__rules">
      <li>
        <svg className="mg-howto__clock" viewBox="0 0 80 80" aria-hidden="true">
          <circle cx="40" cy="40" r="33" pathLength="1" />
          <circle cx="40" cy="40" r="33" pathLength="1" />
        </svg>
        <div>
          <b className="mg-howto__time">{mmss(time)} minutes</b>
          <span>{text.time}</span>
        </div>
      </li>
      <li>
        <Lives lives={lives} max={lives} />
        <div>
          <b>{lives} hearts</b>
          <span>{text.lives} No hearts left = game over.</span>
        </div>
      </li>
      <li>
        <strong aria-hidden="true">{MAX_SCORE}</strong>
        <div>
          <b>{MAX_SCORE} points</b>
          <span>{text.points}</span>
        </div>
      </li>
    </ul>
  );
}

// Armin jumps onto a cat-eared card and shows how to play, one step at a time, then the rules.
// `again`: opened during a run, which goes on after it.
function HowTo({ id, again, onDone }) {
  const { steps } = HOWTO[id];
  const fx = useFx();
  const [page, setPage] = useState(0);
  const main = useRef(null);
  const last = page === steps.length;
  const step = steps[page];

  useEffect(() => main.current?.focus({ preventScroll: true }), []);
  // the next step's recording, so it shows at once
  useEffect(() => {
    if (steps[page + 1]) new Image().src = clip(steps[page + 1].clip);
  }, [page, steps]);

  const go = (n) => {
    fx.sound('flip');
    if (n > steps.length) onDone();
    else setPage(n);
  };

  return (
    <div className="mg-howto" role="dialog" aria-modal="true" aria-label="How to play" onKeyDown={(e) => e.key === 'Escape' && onDone()}>
      <div className="mg-howto__wrap">
        <div className="mg-howto__leap">
          <Armin act={page % 2 ? 'point' : 'hop'} run={page} className="mg-howto__mascot" />
        </div>
        <div className="mg-says mg-howto__card">
          <Ear side="l" />
          <Ear side="r" />
          <div className="mg-howto__page" aria-live="polite">
            {last ? (
              <>
                <h2>The rules</h2>
                <Rules id={id} />
              </>
            ) : (
              <>
                <picture key={step.clip}>
                  <source srcSet={clip(`${step.clip}-still`)} media="(prefers-reduced-motion: reduce)" />
                  <img src={clip(step.clip)} alt="" draggable="false" />
                </picture>
                <div className="mg-howto__text">
                  <h2>
                    <i>{page + 1}</i>
                    {step.title}
                  </h2>
                  <p>{step.text}</p>
                </div>
              </>
            )}
          </div>
          <div className="mg-howto__bar">
            <button type="button" className="mg-howto__skip" onClick={onDone} style={last ? { visibility: 'hidden' } : undefined}>
              {again ? 'Close' : 'Skip'}
            </button>
            <span className="mg-howto__dots">
              {Array.from({ length: steps.length + 1 }, (_, k) => (
                <button
                  key={k}
                  type="button"
                  className={k === page ? 'mg-on' : undefined}
                  onClick={() => go(k)}
                  aria-label={k < steps.length ? `Step ${k + 1}: ${steps[k].title}` : 'The rules'}
                  aria-current={k === page ? 'step' : undefined}
                />
              ))}
            </span>
            <button ref={main} type="button" className="mg-howto__next" onClick={() => go(page + 1)}>
              {last ? (again ? 'Resume' : 'Play!') : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Armin's card while the player has stopped the game, or asks before starting over (`over`).
function Stopped({ over, onResume, onRestart }) {
  const main = useRef(null);
  useEffect(() => main.current?.focus({ preventScroll: true }), []);
  return (
    <div className="mg-howto" role="dialog" aria-modal="true" aria-label={over ? 'Start over?' : 'Game stopped'} onKeyDown={(e) => e.key === 'Escape' && onResume()}>
      <div className="mg-howto__wrap mg-stopped">
        <div className="mg-howto__leap">
          <Armin act={over ? 'point' : 'hello'} className="mg-howto__mascot" />
        </div>
        <div className="mg-says mg-howto__card">
          <Ear side="l" />
          <Ear side="r" />
          <h2>{over ? 'Start over?' : 'Game stopped'}</h2>
          <p>{over ? 'This run ends and a new one starts from 0.' : 'The clock is stopped too. Come back when you are ready!'}</p>
          <button ref={main} type="button" className="mg-howto__next" onClick={onResume}>
            {over ? 'Keep playing' : '▶ Resume'}
          </button>
          <button type="button" className="mg-stopped__more" onClick={onRestart}>
            ↻ {over ? 'Yes, start over' : 'Restart'}
          </button>
          {!over && (
            <Link to=".." className="mg-stopped__more">
              Quit to games
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// 3, 2, 1, GO! over the waiting game.
const COUNT = ['3', '2', '1', 'GO!'];
const BEAT = 700;
function CountIn({ onDone }) {
  const fx = useFx();
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    fx.sound(n === COUNT.length - 1 ? 'good' : 'tick');
    const t = setTimeout(() => (n === COUNT.length - 1 ? done.current() : setN(n + 1)), BEAT);
    return () => clearTimeout(t);
  }, [n, fx]);
  return (
    <div className="mg-countin" role="status">
      <span key={n}>{COUNT[n]}</span>
    </div>
  );
}

const seenKey = (playerId, id) => `muscle-games:howto:${playerId ?? 'guest'}:${id}`;
const wasSeen = (key) => {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

/**
 * Holds a game still until the player is ready: Armin's how-to-play card (by itself the first time this player opens the
 * game, later from the button above the game), then 3-2-1. The Stop and Restart buttons there also hold it, with a card. The game is on screen behind it with its clock stopped
 * (components/play.js) and its CSS animations paused.
 */
export default function PlayGate({ id, children }) {
  const { playerId } = useGamesConfig();
  const key = seenKey(playerId, id);
  const { setGate, restart } = useContext(GateContext);
  const [phase, setPhase] = useState(() => (wasSeen(key) ? 'count' : 'guide')); // guide -> count -> play -> stop, over or again -> count
  useEffect(() => {
    setGate({ show: setPhase });
    return () => setGate(null);
  }, [setGate]);
  const box = useRef(null);
  const paused = phase !== 'play';

  useEffect(() => {
    box.current.inert = paused; // no taps or keys reach the waiting game
  }, [paused]);

  const ready = () => {
    try {
      localStorage.setItem(key, '1');
    } catch {
      /* storage unavailable: the card shows again next time */
    }
    setPhase('count');
  };

  return (
    <PlayContext.Provider value={{ paused }}>
      <div ref={box} className={paused ? 'mg-waiting' : undefined}>
        {children}
      </div>
      {(phase === 'guide' || phase === 'again') && <HowTo id={id} again={phase === 'again'} onDone={ready} />}
      {(phase === 'stop' || phase === 'over') && <Stopped key={phase} over={phase === 'over'} onResume={() => setPhase('count')} onRestart={restart} />}
      {phase === 'count' && <CountIn onDone={() => setPhase('play')} />}
    </PlayContext.Provider>
  );
}

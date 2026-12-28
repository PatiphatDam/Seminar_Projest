import { useEffect, useRef } from 'react';
import sheets from './armin/sheets.json';
import still from './armin/still.webp';
import hello from './armin/hello.webp';
import fidget from './armin/fidget.webp';
import flex from './armin/flex.webp';
import point from './armin/point.webp';
import hop from './armin/hop.webp';

// Armin, the muscle-buddy mascot: a cat-bot in a red muscle hood, modelled in Blender (scripts/armin). Each move is a sheet of
// rendered frames that starts and ends in the standing still, stepped with a transform so a busy game can't make it stutter.
const SHEETS = { hello, fidget, flex, point, hop };
const NEXT = { hello: 'point', point: 'hop' }; // likely needed next: fetched once this move has played
const REST = 2000; // ms he stands still between moves that loop
const { figure, ratio, stills, fps } = sheets;
const pct = (v) => `${v * 100}%`;
// The box an <Armin> takes up is the standing figure; frames are larger, so paws and jumps reach outside it.
const BOX = { aspectRatio: (figure.w * ratio) / figure.h };
const FRAME = { left: pct(-figure.x / figure.w), top: pct(-figure.y / figure.h), width: pct(1 / figure.w), height: pct(1 / figure.h) };

const loading = {};
const load = (move) =>
  (loading[move] ??= new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(SHEETS[move]);
    img.onerror = () => {
      delete loading[move];
      reject(new Error(`Armin: ${move} did not load`));
    };
    img.src = SHEETS[move];
  }));

// Plays one move in the frame; resolves when he stands still again.
async function playMove(frame, move, live) {
  await load(move);
  const img = new Image();
  img.src = SHEETS[move];
  img.alt = '';
  await img.decode();
  if (!live()) return;
  const { frames, cols, rows } = sheets.moves[move];
  Object.assign(img.style, { width: pct(cols), height: pct(rows) });
  const at = (i) => `translate(${(-(i % cols) / cols) * 100}%, ${(-Math.floor(i / cols) / rows) * 100}%)`;
  const steps = Array.from({ length: frames }, (_, i) => ({ transform: at(i), offset: i / frames, easing: 'steps(1, end)' }));
  steps.push({ transform: at(frames - 1), offset: 1 });
  frame.append(img);
  frame.classList.add('is-moving');
  const anim = img.animate(steps, { duration: (frames / fps) * 1000, fill: 'forwards' });
  // The browser keeps the steps' first size, so a resize (a turned phone) would show pieces of two frames: stop there.
  const width = frame.offsetWidth;
  const watch = new ResizeObserver(() => frame.offsetWidth !== width && anim.finish());
  watch.observe(frame);
  try {
    await anim.finished;
  } finally {
    watch.disconnect();
    img.remove();
    if (live()) frame.classList.remove('is-moving');
  }
}

/** mood: the face he stands with. act: a move played once each time `run` changes. moves: moves looped with a rest in between. */
export function Armin({ mood = 'happy', act = null, run = 0, moves = null, className = '' }) {
  const frameRef = useRef(null);
  const loop = moves?.join();

  useEffect(() => {
    const list = loop ? loop.split(',') : act ? [act] : [];
    if (!list.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const frame = frameRef.current;
    let alive = true;
    let timer;
    const live = () => alive;
    (async () => {
      for (let i = 0; alive && (loop || i < list.length); i++) {
        const move = list[i % list.length];
        await playMove(frame, move, live);
        if (NEXT[move]) load(NEXT[move]).catch(() => {});
        if (loop) await new Promise((resolve) => (timer = setTimeout(resolve, REST)));
      }
    })().catch(() => {}); // a sheet that can't load just leaves him standing
    return () => {
      alive = false;
      clearTimeout(timer);
      frame.classList.remove('is-moving');
      frame.querySelectorAll('img').forEach((img) => img.remove());
    };
  }, [act, run, loop]);

  const face = Math.max(0, stills.indexOf(mood));
  return (
    <span className={`mg-armin ${className}`} style={BOX} aria-hidden="true">
      <span ref={frameRef} className="mg-armin__frame" style={FRAME}>
        <span
          className="mg-armin__still"
          style={{ backgroundImage: `url("${still}")`, backgroundSize: `${stills.length * 100}% 100%`, backgroundPositionX: pct(face / (stills.length - 1)) }}
        />
      </span>
    </span>
  );
}

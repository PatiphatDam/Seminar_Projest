import { Link } from 'react-router-dom';
import { GAMES, MAX_SCORE, bestOf } from './games/meta.js';
import { useScores } from './scores.jsx';
import { BalloonScene, DiameterScene, GroupSortScene } from './covers.jsx';
import { Armin } from './fx/Armin.jsx';
import { useGamesConfig } from './config.js';

const SCENES = { 'balloon-pop': BalloonScene, 'group-sort': GroupSortScene, diameter: DiameterScene };

function GameCard({ g, n }) {
  const { best } = useScores();
  const Scene = SCENES[g.id];
  const top = bestOf(g, best);

  return (
    <li className="mg-game-card">
      <div className="mg-game-card__cover">
        <Scene />
      </div>
      <div className="mg-game-card__body">
        <div className="mg-game-card__titlerow">
          <h2>
            <span className="mg-game-card__num">Game {n}</span>
            {g.title}
          </h2>
        </div>
        <p className="mg-game-card__goal">{g.goal}</p>
        <div className="mg-game-card__tags">
          <span className="mg-lo-tag" title={g.loText}>
            {g.lo}
          </span>
          <span className="mg-chip">⏱ {g.minutes}</span>
          <span className="mg-chip">🎯 {MAX_SCORE} points</span>
        </div>
        <p className="mg-game-card__best">
          {top === undefined ? 'No score yet' : `Your best: ${top} / ${MAX_SCORE}`}
        </p>
        <Link to={g.id} className="mg-btn mg-btn--primary mg-btn--block mg-btn--pulse" aria-label={`Play ${g.title}`}>
          ▶ Play
        </Link>
      </div>
    </li>
  );
}

const MOVES = ['hello', 'fidget', 'flex']; // Armin greets, then shows off, resting in between

// A cat ear like the ones on Armin's hood, on a top corner of his speech bubble.
function Ear({ side }) {
  return (
    <svg className={`mg-says__ear mg-says__ear--${side}`} viewBox="0 0 46 40" aria-hidden="true">
      <path d="M3 40 L9 5 Q10 0 15 3 L44 40Z" fill="#e5383f" />
      <path d="M10 40 L14 12 L36 40Z" fill="#fff3ea" />
      <path d="M14 40 L17 22 L31 40Z" fill="#ffb0b4" />
    </svg>
  );
}

export default function GamesHub() {
  const { hubTitle } = useGamesConfig();
  return (
    <main className="mg-page">
      {hubTitle && (
        <div className="mg-hub-title">
          <p className="mg-eyebrow">Muscular Tissues I</p>
          <h1>Games</h1>
        </div>
      )}
      <header className="mg-hub-hero">
        <Armin moves={MOVES} className="mg-hub-hero__mascot" />
        <div className="mg-says">
          <Ear side="l" />
          <Ear side="r" />
          <svg className="mg-says__tail" viewBox="0 0 32 32" aria-hidden="true">
            <path className="mg-says__line" d="M27 4 L3 17 L27 30" />
            <path className="mg-says__gap" d="M23.5 8.5h6v17h-6z" />
          </svg>
          <p className="mg-says__hi">Hi, I’m Armin!</p>
          <p>
            I’m your muscle buddy. Each game is worth <b>10 points</b> and your <b>best score</b> counts. Every game is
            open, so play in any order!
          </p>
        </div>
      </header>

      <ul className="mg-games-grid">
        {GAMES.map((g, i) => (
          <GameCard key={g.id} g={g} n={i + 1} />
        ))}
      </ul>
    </main>
  );
}

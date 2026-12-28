import { Armin } from '../fx/Armin.jsx';

const JUMP = ['hop'];

// A full score on any end screen: Armin stands on the top edge of the card and jumps for joy, resting in between.
export default function Cheer({ score, max }) {
  if (score < max) return null;
  return (
    <div className="mg-rcheer">
      <Armin moves={JUMP} className="mg-rcheer__mascot" />
      <p>Perfect score! 🎉</p>
    </div>
  );
}

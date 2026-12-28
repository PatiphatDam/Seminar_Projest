// What Armin explains on the how-to-play card before each game (components/HowTo.jsx), by score key. A step's `clip` is a
// short recording of the real game (games/howto/*.webp, made by scripts/howto); `rules` fills the last page, next to
// the time limit and hearts from rules.js.
export const HOWTO = {
  'balloon-pop': {
    steps: [
      { clip: 'balloon-tap', title: 'Pop the match', text: 'Read the clue, then tap the balloon with the answer.' },
      { clip: 'balloon-ice', title: 'Ice orb = slow', text: 'Tap the blue orb and all balloons fall slowly for a while.' },
      { clip: 'balloon-fire', title: 'Fire orb = burn', text: 'Tap the red orb and it burns away one wrong balloon.' },
      { clip: 'balloon-atp', title: 'ATP power', text: '4 right answers fill the bar. Tap it to remove 2 wrong balloons.' },
    ],
    rules: {
      time: 'Answer 10 clues before time runs out.',
      lives: 'A wrong balloon, or letting the right one land, costs 1 heart.',
      points: 'Each right answer = 1 point.',
    },
  },
  'group-sort:memory': {
    steps: [
      { clip: 'memory-pic', title: 'Pick a picture', text: 'Tap one picture on the evidence board.' },
      { clip: 'memory-fact', title: 'Tap its fact', text: 'Find the fact that goes with it. A red string ties the pair.' },
      { clip: 'memory-wrong', title: 'Mind your hearts', text: 'Two cards that don’t match cost you a heart.' },
    ],
    rules: {
      time: 'Find 24 pairs in 2 stages before time runs out.',
      lives: 'Each wrong pair costs 1 heart.',
      points: 'More pairs, more points. All 24 = 10.',
    },
  },
  'group-sort:conveyor': {
    steps: [
      { clip: 'conveyor-read', title: 'Read the crate', text: 'Look at the glowing crate and read its fact.' },
      { clip: 'conveyor-press', title: 'Press its group', text: 'Press the picture it belongs to. The robot arm packs it.' },
      { clip: 'conveyor-fall', title: 'Don’t let it fall', text: 'A crate that rolls off the belt costs you a heart.' },
    ],
    rules: {
      time: 'Pack 24 crates in 2 stages before time runs out.',
      lives: 'A wrong bin or a fallen crate costs 1 heart.',
      points: 'More crates, more points. All 24 = 10.',
    },
  },
  diameter: {
    steps: [
      { clip: 'diameter-clue', title: 'Read the clue', text: 'It tells you which piece to look for.' },
      { clip: 'diameter-drag', title: 'Drag the piece', text: 'Drop it on the model. Or tap the piece, then tap the model.' },
      { clip: 'diameter-wrong', title: 'Watch out for fakes', text: 'Some pieces don’t belong here. A wrong one costs you a heart.' },
    ],
    rules: {
      time: 'Build 6 stages before time runs out.',
      lives: 'Each wrong piece costs 1 heart.',
      points: 'More pieces, more points. All 30 = 10.',
    },
  },
};

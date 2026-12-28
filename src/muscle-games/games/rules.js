// Time limit (seconds) and hearts of every game, by score key: the games and Armin's how-to-play card both read them here.
// Balloon Pop's fall and Conveyor Sort's belt take their speed from the time, so changing it here keeps them in step.
export const RULES = {
  'balloon-pop': { time: 300, lives: 3 }, // 30 s per clue
  'group-sort:memory': { time: 300, lives: 3 },
  'group-sort:conveyor': { time: 300, lives: 3 },
  diameter: { time: 600, lives: 3 },
};

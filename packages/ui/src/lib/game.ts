/** One letter for the eye: a Thai vowel or tone mark stays with the letter it belongs to, and an emoji stays whole. */
export function lettersOf(text: string): string[] {
  return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text), ({ segment }) => segment);
}

/** Most points first. Two with the same points share a place, and the place after them is left out. */
export function ranked<T extends { score: number }>(entries: readonly T[]): (T & { rank: number })[] {
  const sorted = [...entries].sort((a, b) => b.score - a.score);
  return sorted.map((entry) => ({ ...entry, rank: sorted.findIndex(({ score }) => score === entry.score) + 1 }));
}

/** Between nothing and everything, as a share from 0 to 1. */
export const shareOf = (value: number, max: number) => (max > 0 ? Math.min(1, Math.max(0, value / max)) : 0);

/**
 * How wide the bar of a level is on its way. `at` is the level plus the share of the next one, so 3.5 is half way through level 3.
 * On the way to a new level it first fills up, then starts again from nothing.
 */
export function levelFrames(at: number, was: number): { width: string; offset?: number }[] {
  const wide = (n: number) => `${Math.round((n - Math.floor(n)) * 1000) / 10}%`;
  const frames = [{ width: wide(was) }, { width: wide(at) }];
  return Math.floor(at) > Math.floor(was) ? [frames[0]!, { width: "100%", offset: 0.55 }, { width: "0%", offset: 0.55 }, frames[1]!] : frames;
}

/** Where the arrow keys go in a grid. It stays where it is at an edge. */
export function gridStep(key: string, from: number, count: number, columns: number): number {
  const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[key] ?? 0;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const to = from + by;
  return to < 0 || to >= count ? from : to;
}

/** Mixed up, every order as likely as the others. */
export function shuffled<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j]!, mixed[i]!];
  }
  return mixed;
}

/** Which slice is on top of a wheel that has turned this many degrees. The first slice starts there, and the others follow clockwise. */
export function sliceOnTop(angle: number, count: number): number {
  const step = 360 / count;
  return ((Math.round(-angle / step) % count) + count) % count;
}

/** The next angle where this slice is on top, at least `least` degrees further. `off` is how far it stops from the middle: -0.5 and 0.5 are its edges. */
export function wheelStop(from: number, slice: number, count: number, least: number, off = 0): number {
  const at = -(slice + off) * (360 / count);
  return at + Math.ceil((from + least - at) / 360) * 360;
}

/** The squares of a grid that a round finger touches, as numbers from left to right and from top to bottom. All in shares of the width, so `high` is height by width. */
export function squaresUnder(x: number, y: number, radius: number, columns: number, high: number): number[] {
  const size = 1 / columns;
  const rows = Math.max(1, Math.round(high / size));
  const found: number[] = [];
  for (let row = Math.max(0, Math.floor((y - radius) / size)); row <= Math.min(rows - 1, Math.floor((y + radius) / size)); row++) {
    for (let col = Math.max(0, Math.floor((x - radius) / size)); col <= Math.min(columns - 1, Math.floor((x + radius) / size)); col++) {
      if (Math.hypot((col + 0.5) * size - x, (row + 0.5) * size - y) <= radius) found.push(row * columns + col);
    }
  }
  return found;
}

/** Somebody who looks out of a hole. */
export interface Peek {
  id: number;
  hole: number;
  /** Better not touched. */
  trap: boolean;
  /** When it goes away again, in milliseconds of the game. */
  until: number;
  /** Touched already, and on its way out. */
  hit: boolean;
}

/** Everything a game with holes has to remember. */
export interface PeekGame {
  time: number;
  next: number;
  ids: number;
  peeks: readonly Peek[];
}

export interface PeekRules {
  holes: number;
  /** Length of the game in milliseconds. */
  length: number;
  /** How long somebody looks out at the start. It gets shorter. */
  stay: number;
  /** One in how many is a trap. 0 for none. */
  traps: number;
}

export const newPeekGame: PeekGame = { time: 0, next: 300, ids: 0, peeks: [] };

/** Lets a game with holes go on for a moment. It gets quicker towards the end, and nobody comes out just before it is over. */
export function peekOn(game: PeekGame, ms: number, rules: PeekRules, random: () => number = Math.random): PeekGame {
  const time = game.time + ms;
  const quick = 1 - 0.4 * shareOf(time, rules.length);
  let peeks = game.peeks.every((peek) => peek.until > time) ? game.peeks : game.peeks.filter((peek) => peek.until > time);
  let { next, ids } = game;
  if (time >= next) {
    const free = Array.from({ length: rules.holes }, (_, i) => i).filter((hole) => !peeks.some((peek) => peek.hole === hole));
    if (free.length && time < rules.length - 700) {
      const trap = rules.traps > 0 && ids > 1 && random() < 1 / rules.traps;
      peeks = [...peeks, { id: ids++, hole: free[Math.floor(random() * free.length)]!, trap, until: time + rules.stay * quick, hit: false }];
    }
    next = time + rules.stay * quick * (0.5 + random() * 0.35);
  }
  return { time, next, ids, peeks };
}

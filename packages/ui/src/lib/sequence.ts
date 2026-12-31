import { AWAY, CARD, HEAD, type Road, type Size } from "./map";

const EDGE = 28;
/** The least room between two heads. */
const NEAR = 32;
/** What an arrow needs next to its words. */
const BESIDE = 92;
/** A call begins right next to the line, not on it. */
const BEGIN = 9;
const ROW = 22;
/** Around calls that belong together, and for their name. */
const AROUND = 18;
const NAME = 20;
/** How far a call to itself goes out, and from there to its words. */
const LOOP = 56;
const THEN = 14;

interface Call {
  from: string;
  to: string;
  block?: string;
}

export interface SequencePlan extends Size {
  /** The middle of every head. */
  heads: Map<string, readonly [x: number, y: number]>;
  /** Where the lines start and end. */
  lines: readonly [top: number, bottom: number];
  /** One for each call, from top to bottom. */
  roads: Road[];
  blocks: (Size & { name: string; x: number; y: number })[];
}

const num = (n: number) => Math.round(n * 10) / 10;

/** Who stands where, and at which height every call goes. Calls to somebody who is not there are an error in the data, so they are left out. */
export function planSequence(who: readonly { id: string }[], calls: readonly Call[], tags: readonly Size[]): SequencePlan {
  const place = new Map(who.map(({ id }, i) => [id, i]));
  const known = calls.flatMap((call, i) => {
    const [a, b] = [place.get(call.from), place.get(call.to)];
    return a === undefined || b === undefined ? [] : [{ ...call, i, a, b, tag: tags[i]! }];
  });
  // neighbours stand as near as their words let them
  const gaps = who.map(() => CARD.width + NEAR);
  for (const { a, b, tag } of known.filter((call) => Math.abs(call.a - call.b) <= 1)) {
    const at = Math.min(a, b);
    gaps[at] = Math.max(gaps[at]!, a === b ? LOOP + THEN + tag.width + 24 : tag.width + BESIDE);
  }
  const last = who.length - 1;
  const right = Math.max(CARD.width / 2, ...known.filter(({ a, b }) => a === b && a === last).map(({ tag }) => LOOP + THEN + tag.width + 6), known.some((call) => call.block) ? CARD.width / 2 : 0);
  const xs = who.map((_, i) => EDGE + CARD.width / 2 + gaps.slice(0, i).reduce((sum, gap) => sum + gap, 0));
  const top = EDGE + CARD.height;

  let y = top + 16;
  const blocks: SequencePlan["blocks"] = [];
  let open: { name: string; from: number; a: number; b: number } | undefined;
  const close = () => {
    if (!open) return;
    y += AROUND - ROW / 2;
    blocks.push({ name: open.name, x: num(open.a), y: num(open.from), width: num(open.b - open.a), height: num(y - open.from) });
    open = undefined;
    y += 12;
  };
  const roads = known.map(({ from, to, block, a, b, i, tag }): Road => {
    if (open && open.name !== block) close();
    if (block && !open) {
      y += NAME;
      open = { name: block, from: y, a: Infinity, b: -Infinity };
      y += NAME;
    }
    const [x1, x2] = [xs[a]!, xs[b]!];
    if (open) {
      open.a = Math.min(open.a, Math.min(x1, x2) - 34);
      open.b = Math.max(open.b, a === b ? x1 + LOOP + THEN + tag.width + 16 : Math.max(x1, x2) + 34);
    }
    const tall = Math.max(tag.height, a === b ? 48 : 30);
    const middle = num(y + ROW / 2 + tall / 2);
    y += tall + ROW;
    const base = { from, to, both: false, links: [i] };
    if (a === b) {
      const [up, low] = [middle - 19, middle + 19];
      return {
        ...base,
        path: `M${num(x1 + BEGIN)} ${up}H${num(x1 + LOOP - 19)}A19 19 0 0 1 ${num(x1 + LOOP - 19)} ${low}H${num(x1 + AWAY + HEAD * 0.7)}`,
        spot: { x: num(x1 + LOOP + THEN + tag.width / 2), y: middle, upright: false },
        heads: [{ x: num(x1 + AWAY), y: low, turn: 180 }],
      };
    }
    const side = Math.sign(x2 - x1);
    // the words stand in the middle of what can be seen of the road, without its arrow
    const spot = { x: num((x1 + x2 + (BEGIN - AWAY - HEAD) * side) / 2), y: middle, upright: false };
    return { ...base, path: `M${num(x1 + BEGIN * side)} ${middle}H${num(x2 - (AWAY + HEAD * 0.7) * side)}`, spot, heads: [{ x: num(x2 - AWAY * side), y: middle, turn: side > 0 ? 0 : 180 }] };
  });
  close();
  return {
    width: num((xs.at(-1) ?? 0) + right + EDGE),
    height: num(y + 18 + EDGE),
    heads: new Map(who.map(({ id }, i) => [id, [num(xs[i]!), EDGE + CARD.height / 2]])),
    lines: [top, num(y + 14)],
    roads,
    blocks,
  };
}

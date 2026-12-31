/** A card on the board, and the way from one to the next. Everything is counted in sixteenths of an em. */
export const CARD = { width: 136, height: 134 };
/** The way from one column to the next, and between two rows. Roads that go down need a little less. */
const GAP = { right: { along: 84, across: 52 }, down: { along: 76, across: 40 } };
/** What an arrow and a bend need next to the words on a road. */
const BESIDE = 80;
const EDGE = 28;
/** Room for the name of a group above its first card. */
const NAME = 22;
const AROUND = 20;
const ROUND = 20;
/** From the edge of a card to the point of an arrow, and how long the arrow is. */
export const AWAY = 13;
export const HEAD = 15;

interface Part {
  id: string;
  group?: string;
  at?: readonly [column: number, row: number];
  /** When it is not as large as the others. */
  size?: Size;
  /** It has a point on each side, so all roads begin and end there. */
  pointed?: boolean;
}
interface Link {
  from: string;
  to: string;
}
type Point = readonly [x: number, y: number];
export interface Size {
  width: number;
  height: number;
}
/** Words on one road stand on top of each other, with the road between them. */
export const APART = 14;

export interface PlanOptions {
  /** Where it all goes to. */
  direction?: "right" | "down";
  /** How large a card is. */
  size?: Size;
  /** The room that the words on a road need, for each link. */
  tags?: readonly (Size | undefined)[];
}

const mean = (list: readonly number[]) => list.reduce((sum, n) => sum + n, 0) / list.length;

/** Puts everything that is in one column as near as possible to where it wants to be, at least one row apart. */
export function spread(wanted: readonly number[]): number[] {
  // neighbours that want the same place share it, and stand around it
  const heaps: number[][] = [];
  wanted.forEach((want, i) => {
    let heap = [want - i];
    while (heaps.length && mean(heaps.at(-1)!) > mean(heap)) heap = [...heaps.pop()!, ...heap];
    heaps.push(heap);
  });
  return heaps.flatMap((heap) => heap.map(() => mean(heap))).map((at, i) => Math.round((at + i) * 2) / 2);
}

/** Finds a column and a row for every part: what comes first stands on the left. Parts that say where they are stay there. */
export function placeParts(parts: readonly Part[], links: readonly Link[]): Map<string, Point> {
  const ids = new Set(parts.map((part) => part.id));
  const ways = links.filter(({ from, to }) => from !== to && ids.has(from) && ids.has(to));
  // a way that leads back to where it came from does not count, or there would be no first one
  const depth = new Map<string, number>();
  const seen = new Map<string, "open" | "done">();
  const order: string[] = [];
  const back = new Set<Link>();
  const visit = (id: string) => {
    seen.set(id, "open");
    for (const way of ways) {
      if (way.from !== id) continue;
      if (seen.get(way.to) === "open") back.add(way);
      else if (!seen.has(way.to)) visit(way.to);
    }
    seen.set(id, "done");
    order.unshift(id);
  };
  const starts = parts.filter(({ id }) => !ways.some((way) => way.to === id));
  for (const { id } of [...starts, ...parts]) if (!seen.has(id)) visit(id);
  const forth = ways.filter((way) => !back.has(way));
  for (const id of order) depth.set(id, Math.max(0, ...forth.filter((way) => way.to === id).map((way) => depth.get(way.from)! + 1)));

  const spots = new Map<string, Point>();
  for (const part of parts) if (part.at) spots.set(part.id, part.at);
  const free = parts.filter((part) => !part.at);
  for (let column = 0; column <= Math.max(0, ...depth.values()); column++) {
    const here = free.filter((part) => depth.get(part.id) === column).map((part, i) => {
      const before = forth.filter((way) => way.to === part.id && spots.has(way.from)).map((way) => spots.get(way.from)![1]);
      return { part, want: before.length ? mean(before) : i };
    });
    // a group stays together
    const wantOf = ({ part, want }: (typeof here)[number]) => (part.group ? mean(here.filter((one) => one.part.group === part.group).map((one) => one.want)) : want);
    const sorted = here
      .map((one) => ({ ...one, pull: wantOf(one) }))
      .sort((a, b) => a.pull - b.pull || (a.part.group === b.part.group ? a.want - b.want : (a.part.group ?? "").localeCompare(b.part.group ?? "")));
    spread(sorted.map((one) => one.want)).forEach((row, i) => spots.set(sorted[i]!.part.id, [column, row]));
  }
  return spots;
}

export interface Road {
  from: string;
  to: string;
  /** Somebody goes back the same way. */
  both: boolean;
  /** The links that use it, by their place in the list. */
  links: number[];
  path: string;
  /** Where a number can sit, and if the road goes up and down there. */
  spot: { x: number; y: number; upright: boolean };
  /** The arrows: their point, and where they look, in degrees. */
  heads: { x: number; y: number; turn: number }[];
}

export interface MapPlan {
  width: number;
  height: number;
  /** The middle of every card. */
  cards: Map<string, Point>;
  groups: { id: string; x: number; y: number; width: number; height: number }[];
  roads: Road[];
}

const num = (n: number) => Math.round(n * 10) / 10;

/** Straight lines with round corners. */
function drawWay(points: readonly Point[]) {
  return points
    .map(([x, y], i) => {
      const [before, after] = [points[i - 1], points[i + 1]];
      if (!before) return `M${num(x)} ${num(y)}`;
      if (!after) return `L${num(x)} ${num(y)}`;
      const [a, b] = [Math.hypot(x - before[0], y - before[1]), Math.hypot(after[0] - x, after[1] - y)];
      const r = Math.min(ROUND, a / 2, b / 2);
      if (!r) return "";
      return `L${num(x + ((before[0] - x) * r) / a)} ${num(y + ((before[1] - y) * r) / a)}Q${num(x)} ${num(y)} ${num(x + ((after[0] - x) * r) / b)} ${num(y + ((after[1] - y) * r) / b)}`;
    })
    .join("");
}

/** Works out where everything goes. It needs no browser, so the server draws the same picture. */
export const planMap = (parts: readonly Part[], links: readonly Link[], options: PlanOptions = {}): MapPlan => drawMap(parts, links, options);

/** More room on each side: left, top, right and bottom. */
type Room = readonly [number, number, number, number];
function drawMap(parts: readonly Part[], links: readonly Link[], options: PlanOptions, room?: Room): MapPlan {
  const { direction = "right", size = CARD, tags = [] } = options;
  const spots = placeParts(parts, links);
  // it is always planned from left to right. To go down, x and y change places at the end
  const down = direction === "down";
  const flip = ([x, y]: Point): Point => (down ? [y, x] : [x, y]);
  const turned = ({ width, height }: Size): Size => (down ? { width: height, height: width } : { width, height });
  const card = turned(size);
  const own = new Map(parts.map((part) => [part.id, turned(part.size ?? size)]));
  const halfOf = (id: string) => own.get(id)!.width / 2;
  const tallOf = (id: string) => own.get(id)!.height / 2;
  const pointed = new Set(parts.flatMap((part) => (part.pointed ? part.id : [])));
  const { along, across } = GAP[direction];
  const LANE = along / 2;
  const sources = (id: string) => new Set(links.filter((link) => link.to === id && link.from !== id && spots.has(link.from)).map((link) => link.from)).size;
  const targets = (id: string) => new Set(links.filter((link) => link.from === id && link.to !== id && spots.has(link.to)).map((link) => link.to)).size;
  /** All the words that the links between two cards say. */
  const stackOf = (used: readonly number[]): Size | undefined => {
    const all = used.flatMap((i) => tags[i] ?? []);
    return all.length ? { width: Math.max(...all.map((tag) => tag.width)), height: all.reduce((sum, tag) => sum + tag.height, (all.length - 1) * APART) } : undefined;
  };
  // words make the way between two columns longer, or the one between two rows
  const wide = Array.from({ length: Math.max(1, ...[...spots.values()].map(([column]) => Math.ceil(column))) }, () => along);
  let between = across;
  links.forEach(({ from, to }) => {
    const [a, b] = [spots.get(from), spots.get(to)];
    const words = a && b && from !== to && stackOf(links.flatMap((link, i) => ((link.from === from && link.to === to) || (link.from === to && link.to === from) ? i : [])));
    const both = links.some((link) => link.from === to && link.to === from);
    if (!words) {
      // an arrow at each end needs more room for the numbers between them
      const at = a && b ? Math.floor(Math.min(a[0], b[0])) : -1;
      if (both && a![0] !== b![0] && at in wide) wide[at] = Math.max(wide[at]!, along + 22);
      return;
    }
    const need = turned(words);
    if (a[0] === b[0]) between = Math.max(between, need.height + (both ? 76 : 56));
    else {
      // it runs along between two rows, so its words need room there
      if (Math.abs(a[0] - b[0]) > 1) between = Math.max(between, need.height + 24);
      const at = Math.abs(a[0] - b[0]) <= 1 ? Math.floor(Math.min(a[0], b[0])) : a[0] < b[0] ? Math.ceil(b[0]) - 1 : Math.floor(b[0]);
      // going down, the name of a group is in the way of the words
      const named = down && parts.some((part) => part.group && Math.ceil(spots.get(part.id)![0]) === at + 1) ? 34 : 0;
      // and so is the lane where a road divides
      const fork = (down && targets(from) > 1 ? 18 : 0) + (sources(to) > 1 && Math.abs(a[1] - b[1]) > 0.01 ? (down ? 18 : 8) : 0);
      if (at in wide) wide[at] = Math.max(wide[at]!, need.width + BESIDE + named + fork);
    }
  });
  /** The largest card in a column. */
  const deepest = (column: number) => Math.max(0, ...[...spots].filter(([, [at]]) => Math.abs(at - column) < 1).map(([id]) => own.get(id)!.width)) || card.width;
  const columnAt = (column: number): number => {
    const whole = Math.max(0, Math.floor(column));
    const next = (deepest(whole) + deepest(whole + 1)) / 2 + (wide[whole] ?? along);
    const before = Array.from({ length: whole }, (_, i) => (deepest(i) + deepest(i + 1)) / 2 + (wide[i] ?? along)).reduce((sum, step) => sum + step, 0);
    return before + (column - whole) * next;
  };
  const highest = Math.max(card.height, ...[...own.values()].map(({ height }) => height));
  const raw = new Map([...spots].map(([id, [column, row]]): [string, Point] => [id, [columnAt(column), row * (highest + between)]]));
  const boxes = [...new Set(parts.flatMap((part) => part.group ?? []))].map((id) => {
    const inside = parts.filter((part) => part.group === id).map((part) => part.id);
    const edge = (axis: 0 | 1, side: 1 | -1) => side * Math.max(...inside.map((one) => side * raw.get(one)![axis] + (axis ? tallOf(one) : halfOf(one)))) + side * AROUND;
    const [x, y] = [edge(0, -1) - (down ? NAME : 0), edge(1, -1) - (down ? 0 : NAME)];
    return { id, x, y, width: edge(0, 1) - x, height: edge(1, 1) - y };
  });

  type Try = { points: Point[]; upright: number[]; flat: number[] };
  const ways = new Map<string, { from: string; to: string; both: boolean; links: number[]; way: Try }>();
  /** How many other cards a road would run over. */
  const hits = (from: string, to: string, points: readonly Point[]) => {
    const others = [...raw].filter(([id]) => id !== from && id !== to).map(([id, [x, y]]) => ({ x, y, half: halfOf(id) + 6, tall: tallOf(id) + 6 }));
    return points.slice(1).reduce((sum, [x2, y2], j) => {
      const [x1, y1] = points[j]!;
      return sum + others.filter(({ x, y, half, tall }) => Math.max(x1, x2) > x - half && Math.min(x1, x2) < x + half && Math.max(y1, y2) > y - tall && Math.min(y1, y2) < y + tall).length;
    }, 0);
  };
  links.forEach(({ from, to }, i) => {
    const [a, b] = [raw.get(from), raw.get(to)];
    if (!a || !b || from === to) return;
    const known = ways.get(`${from} ${to}`) ?? ways.get(`${to} ${from}`);
    if (known) {
      known.links.push(i);
      known.both ||= known.from !== from;
      return;
    }
    const [[ax, ay], [bx, by]] = [a, b];
    const tries: Try[] = [];
    const lanes = [...new Set([...raw].flatMap(([id, [, y]]) => [y - tallOf(id) - between / 2, y + tallOf(id) + between / 2]))];
    const [half1, half2, tall1, tall2] = [halfOf(from), halfOf(to), tallOf(from), tallOf(to)];
    if (Math.abs(ax - bx) < 1) {
      const forth = Math.sign(by - ay) || 1;
      tries.push({ points: [[ax, ay + tall1 * forth], [bx, by - tall2 * forth]], upright: [], flat: [] });
      for (const side of [1, -1]) {
        const x = ax + (Math.max(half1, half2) + LANE) * side;
        tries.push({ points: [[ax + half1 * side, ay], [x, ay], [x, by], [bx + half2 * side, by]], upright: [1], flat: [] });
      }
    } else {
      const side = Math.sign(bx - ax);
      const [start, end] = [ax + half1 * side, bx - half2 * side];
      if (Math.abs(ay - by) < 1) tries.push({ points: [[start, ay], [end, by]], upright: [], flat: [] });
      const [first, last] = [start + (LANE - 8) * side, end - (LANE + 8) * side];
      if ((end - start) * side > 20) {
        // where many come together the bend is at the end, so each keeps a piece of its own for its words
        for (const x of new Set(sources(to) > 1 && (targets(from) === 1 || pointed.has(to)) ? [last, first] : [first, last])) tries.push({ points: [[start, ay], [x, ay], [x, by], [end, by]], upright: [1], flat: [] });
        for (const y of lanes) tries.push({ points: [[start, ay], [first, ay], [first, y], [last, y], [last, by], [end, by]], upright: [1, 3], flat: [2] });
      } else {
        // hardly any room between them, so from the top or the bottom
        const forth = Math.sign(by - ay) || 1;
        const y = (ay + by) / 2;
        tries.push({ points: [[ax, ay + tall1 * forth], [ax, y], [bx, y], [bx, by - tall2 * forth]], upright: [], flat: [1] });
      }
    }
    const cost = ({ points }: Try) => hits(from, to, points) * 1e5 + points.length * 60 + points.slice(1).reduce((sum, [x, y], j) => sum + Math.abs(x - points[j]![0]) + Math.abs(y - points[j]![1]), 0);
    const way = tries.reduce((best, one) => (cost(one) < cost(best) ? one : best));
    ways.set(`${from} ${to}`, { from, to, both: false, links: [i], way });
  });

  // roads from one card share a lane, roads from different ones lie next to each other
  const lanes = new Map<string, Set<string>>();
  const each = (use: (key: string, from: string, points: Point[], at: number, axis: 0 | 1) => void) => {
    for (const { from, way } of ways.values()) {
      way.upright.forEach((at) => use(`x${Math.round(way.points[at]![0])}`, from, way.points, at, 0));
      way.flat.forEach((at) => use(`y${Math.round(way.points[at]![1])}`, from, way.points, at, 1));
    }
  };
  each((key, from) => lanes.set(key, (lanes.get(key) ?? new Set()).add(from)));
  const moves: (() => void)[] = [];
  each((key, from, points, at, axis) => {
    const users = [...lanes.get(key)!].sort((a, b) => raw.get(a)![axis ? 0 : 1] - raw.get(b)![axis ? 0 : 1]);
    const apart = axis ? Math.min(14, 20 / users.length) : Math.min(17, 34 / users.length);
    const by = (users.indexOf(from) - (users.length - 1) / 2) * apart;
    if (!by) return;
    moves.push(() => {
      for (const i of [at, at + 1]) points[i] = axis ? [points[i]![0], points[i]![1] + by] : [points[i]![0] + by, points[i]![1]];
    });
  });
  moves.forEach((move) => move());

  // roads that come together on one arrow are fine, but not when more than one of them says something:
  // then each has an arrow of its own, and it is clear which words belong to which road
  for (const id of raw.keys()) {
    if (pointed.has(id)) continue;
    for (const side of [1, -1]) {
      const [x, y] = raw.get(id)!;
      const coming = [...ways.values()].filter(({ to, way: { points } }) => to === id && Math.abs(points.at(-1)![0] - (x - halfOf(id) * side)) < 1 && Math.abs(points.at(-2)![1] - y) < 1);
      if (coming.length < 2 || coming.filter((one) => stackOf(one.links)).length < 2) continue;
      const straight = coming.filter(({ way }) => way.points.length === 2);
      // the one that turns last lies on the inside, so they do not cross
      const from = (sign: number) =>
        coming.filter(({ way: { points } }) => points.length > 2 && Math.sign(points.at(-3)![1] - y || -1) === sign).sort((a, b) => (b.way.points.at(-2)![0] - a.way.points.at(-2)![0]) * side * -sign);
      const [above, under] = [from(-1), from(1)];
      const all = [...above, ...under];
      const apart = straight.length ? Math.min(68, (tallOf(id) * 0.6) / Math.max(above.length, under.length)) : Math.min(68, tallOf(id) / (all.length - 1));
      all.forEach((one, i) => {
        const by = apart * (straight.length ? (i < above.length ? i - above.length : i - above.length + 1) : i - (all.length - 1) / 2);
        const { points } = one.way;
        // a bend near the end moves back a little, or there would be nothing left of the road in front of the arrow
        const [bend, end] = [points.at(-2)![0], points.at(-1)![0]];
        const deep = Math.abs(end - bend) < LANE + 12 && points.length === 4 ? end - (LANE + 16 + 16 * (all.length - 1 - Math.max(above.length, under.length) ? Math.min(i, all.length - 1 - i) : 0)) * side : bend;
        const moved = points.map(([px, py], j): Point => [j > 0 && j === points.length - 3 && px === bend ? deep : j === points.length - 2 ? deep : px, j < points.length - 2 ? py : py + by]);
        if (hits(one.from, one.to, moved) <= hits(one.from, one.to, points)) one.way.points = moved;
      });
    }
  }

  // all of it, with some room around it
  const seen = [...ways.values()].flatMap(({ way }) => way.points);
  const xs = [...[...raw].flatMap(([id, [x]]) => [x - halfOf(id), x + halfOf(id)]), ...boxes.flatMap((b) => [b.x - (down ? 10 : 0), b.x + b.width]), ...seen.flatMap(([x]) => [x - 8, x + 8])];
  const ys = [...[...raw].flatMap(([id, [, y]]) => [y - tallOf(id), y + tallOf(id)]), ...boxes.flatMap((b) => [b.y - (down ? 0 : 10), b.y + b.height]), ...seen.flatMap(([, y]) => [y - 8, y + 8])];
  const [more, below] = [flip([room?.[0] ?? 0, room?.[1] ?? 0]), flip([room?.[2] ?? 0, room?.[3] ?? 0])];
  const [left, top] = parts.length ? [Math.min(...xs) - EDGE - more[0], Math.min(...ys) - EDGE - more[1]] : [0, 0];
  const put = ([x, y]: Point): Point => flip([x - left, y - top]);

  const roads = [...ways.values()].map(({ from, to, both, links: used, way }): Road => {
    const points = way.points.map(put);
    const headAt = (tip: Point, before: Point) => {
      const angle = Math.atan2(tip[1] - before[1], tip[0] - before[0]);
      const back = (far: number): Point => [tip[0] - Math.cos(angle) * far, tip[1] - Math.sin(angle) * far];
      return { head: { x: num(back(AWAY)[0]), y: num(back(AWAY)[1]), turn: Math.round((angle * 180) / Math.PI) }, end: back(AWAY + HEAD * 0.7) };
    };
    const [last, first] = [headAt(points.at(-1)!, points.at(-2)!), headAt(points[0]!, points[1]!)];
    const line: Point[] = [both ? first.end : points[0]!, ...points.slice(1, -1), last.end];
    // a number sits on the last long piece, near the one it goes to, where no other road runs
    let spot = { x: 0, y: 0, upright: false };
    const bend = points.length > 2 ? points.length - 3 : 0;
    const [p, q] = [points[bend]!, points[bend + 1]!];
    const upright = Math.abs(p[0] - q[0]) < 1;
    const long = Math.abs(upright ? q[1] - p[1] : q[0] - p[0]);
    const near = points.length > 2 ? Math.min(long / 2, (upright ? size.height + (down ? along : across) : size.width + (down ? across : along)) / 2) : long < 120 ? (both ? long / 2 : 51) : long / 2;
    const way1 = upright ? Math.sign(q[1] - p[1]) : Math.sign(q[0] - p[0]);
    spot = { x: num(upright ? q[0] : q[0] - near * way1), y: num(upright ? q[1] - near * way1 : q[1]), upright };
    return { from, to, both, links: used, path: drawWay(line), spot, heads: both ? [last.head, first.head] : [last.head] };
  });
  const cards = new Map([...raw].map(([id, p]) => [id, put(p)]));
  const placedCards = [...cards].map(([id, [x, y]]): Box => ({ x, y, ...turned(own.get(id)!) }));
  const lines = [...ways.values()].map(({ way }) => way.points.map(put));
  const taken: Box[] = down ? boxes.map((box) => {
    const [x, y] = put([box.x, box.y]);
    return { x: x + 64, y, width: 100, height: 28 };
  }) : [];
  roads.forEach((road, i) => {
    const words = stackOf(road.links);
    if (words) road.spot = tagSpot(lines, i, road.both, words, placedCards, taken);
    if (words) taken.push({ ...road.spot, ...words });
  });
  // words on roads that begin or end together stand in one line, if there is room for that
  for (const end of ["from", "to"] as const) {
    for (const id of raw.keys()) {
      const same = roads.filter((road) => road[end] === id && stackOf(road.links) && road.spot.upright === down);
      if (same.length < 2) continue;
      const axis = down ? "y" : "x";
      const boxOf = (road: Road): Box => ({ ...road.spot, ...stackOf(road.links)! });
      const rest = [...placedCards, ...taken.slice(0, down ? boxes.length : 0), ...roads.filter((road) => !same.includes(road) && stackOf(road.links)).map(boxOf)];
      const fits = (at: number) =>
        same.every((road) => {
          const box = { ...boxOf(road), [axis]: at };
          const line = lines[roads.indexOf(road)]!;
          const deep = (down ? box.height : box.width) / 2;
          const across = down ? 0 : 1;
          return (
            rest.every((one) => !overlap(box, one, 4)) &&
            same.every((other) => other === road || !overlap(box, { ...boxOf(other), [axis]: at }, 4)) &&
            line.slice(1).some((q, i) => {
              const p = line[i]!;
              // the arrows stay free here as well
              const forth = q[1 - across]! > p[1 - across]!;
              const [start, stop] = [i === 0 && road.both ? AWAY + HEAD : 0, i === line.length - 2 ? AWAY + HEAD : 0];
              const [low, high] = [Math.min(p[1 - across]!, q[1 - across]!), Math.max(p[1 - across]!, q[1 - across]!)];
              return Math.abs(p[across]! - box[down ? "x" : "y"]) < 1 && Math.abs(q[across]! - box[down ? "x" : "y"]) < 1 && at - deep >= low + 4 + (forth ? start : stop) && at + deep <= high - 4 - (forth ? stop : start);
            })
          );
        });
      const at = same.map((road) => road.spot[axis]).find((one, _, all) => all.every((other) => Math.abs(other - one) < 48) && fits(one));
      if (at !== undefined) for (const road of same) road.spot = { ...road.spot, [axis]: at };
    }
  }
  const [width, height] = flip([Math.max(...xs, 0) - left + EDGE + below[0], Math.max(...ys, 0) - top + EDGE + below[1]]);
  // words on a road along the outside may stick out, and then the board grows
  const out = ([[-1, "x", 0], [-1, "y", 0], [1, "x", width], [1, "y", height]] as const).map(([side, axis, end]) => Math.max(0, ...taken.map((box) => Math.ceil(side * (box[axis] - end) + (axis === "x" ? box.width : box.height) / 2 + 10)))) as unknown as Room;
  if (!room && out.some(Boolean)) return drawMap(parts, links, options, out);
  return {
    width: num(width),
    height: num(height),
    cards,
    groups: boxes.map(({ id, x, y, ...box }) => {
      const [gx, gy] = put([x, y]);
      return { id, x: gx, y: gy, ...turned(box) };
    }),
    roads,
  };
}

interface Box extends Size {
  /** The middle of it. */
  x: number;
  y: number;
}
const overlap = (a: Box, b: Box, room: number) => Math.max(0, (a.width + b.width) / 2 + room - Math.abs(a.x - b.x)) * Math.max(0, (a.height + b.height) / 2 + room - Math.abs(a.y - b.y));

/** The best place on a road for its words: not on a card, not on other words, and not where another road runs. */
function tagSpot(lines: readonly (readonly Point[])[], mine: number, both: boolean, words: Size, cards: readonly Box[], taken: readonly Box[]): Road["spot"] {
  const points = lines[mine]!;
  const pieces = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i]![0], y - points[i]![1]));
  const others = lines.flatMap((line, j) => (j === mine ? [] : line.slice(1).map((b, k): Box => {
    const a = line[k]!;
    return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, width: Math.abs(a[0] - b[0]) + 24, height: Math.abs(a[1] - b[1]) + 24 };
  })));
  // near the end that has more room
  const atEnd = pieces.at(-1)! >= pieces[0]!;
  let best = { cost: Infinity, x: 0, y: 0, upright: false };
  for (let i = points.length - 2; i >= 0; i--) {
    const [p, q] = [points[i]!, points[i + 1]!];
    const upright = Math.abs(p[0] - q[0]) < 1;
    const long = pieces[i]!;
    // the arrow stays free, and so does the bend
    const [before, after] = [i === 0 ? (both ? AWAY + HEAD : 0) : 12, i === points.length - 2 ? AWAY + HEAD : 12];
    const free = long - before - after;
    for (const part of [0.5, 0.6, 0.4, 0.7, 0.3]) {
      const t = long ? (before + free * part) / long : 0;
      const box = { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t, ...words };
      const cost =
        cards.reduce((sum, card) => sum + overlap(box, card, 2), 0) * 50 +
        taken.reduce((sum, one) => sum + overlap(box, one, 4), 0) * 50 +
        others.reduce((sum, line) => sum + overlap(box, line, 0), 0) * 2 +
        Math.max(0, (upright ? words.height : words.width) + 8 - free) * 30 +
        (atEnd ? points.length - 2 - i : i) * 40 +
        Math.abs(part - 0.5) * 50;
      if (cost < best.cost) best = { cost, x: num(box.x), y: num(box.y), upright };
    }
  }
  return { x: best.x, y: best.y, upright: best.upright };
}

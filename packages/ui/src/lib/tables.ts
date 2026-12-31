import { placeParts, type Road, type Size } from "./map";

export const SHEET = { width: 212, head: 58, row: 35, foot: 12 };
const EDGE = 28;
const GAP = 132;
const BETWEEN = 36;
/** From a table to the first bend, with room for the word on the end. */
const OUT = 60;

interface Sheet {
  id: string;
  fields: readonly { name: string; to?: string }[];
  at?: readonly [column: number, row: number];
}

export interface Join extends Pick<Road, "path"> {
  from: string;
  to: string;
  /** The row in the first table, counted from 0, and in the second. -1 is its head. */
  rows: readonly [number, number];
  /** Where the words on both ends go. */
  many: readonly [x: number, y: number];
  one: readonly [x: number, y: number];
}
export interface TablePlan extends Size {
  sheets: Map<string, Size & { x: number; y: number }>;
  joins: Join[];
}

const num = (n: number) => Math.round(n * 10) / 10;
const ROUND = 16;
/** Straight lines with round corners. */
const draw = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y], i) => {
    const [a, b] = [points[i - 1], points[i + 1]];
    if (!a) return `M${num(x)} ${num(y)}`;
    if (!b) return `L${num(x)} ${num(y)}`;
    const [before, after] = [Math.hypot(x - a[0], y - a[1]), Math.hypot(b[0] - x, b[1] - y)];
    const r = Math.min(ROUND, before / 2, after / 2);
    if (r < 0.5) return "";
    return `L${num(x + ((a[0] - x) * r) / before)} ${num(y + ((a[1] - y) * r) / before)}Q${num(x)} ${num(y)} ${num(x + ((b[0] - x) * r) / after)} ${num(y + ((b[1] - y) * r) / after)}`;
  }).join("");

/** Splits `users.id` into the table and its field. */
export const pointsTo = (to: string): [table: string, field: string | undefined] => {
  const dot = to.indexOf(".");
  return dot < 0 ? [to, undefined] : [to.slice(0, dot), to.slice(dot + 1)];
};

/** Tables that others point to stand on the left of them. Every table is as tall as its fields. */
export function planTables(tables: readonly Sheet[]): TablePlan {
  const known = new Set(tables.map((table) => table.id));
  const links = tables.flatMap((table) => table.fields.flatMap(({ to }, row) => {
    if (!to) return [];
    const [other, field] = pointsTo(to);
    const target = tables.find((one) => one.id === other);
    return target && known.has(other) ? [{ from: table.id, to: other, rows: [row, target.fields.findIndex((one) => one.name === field)] as const }] : [];
  }));
  const spots = placeParts(tables, links.map(({ from, to }) => ({ from: to, to: from })));
  const columns = new Map<number, Sheet[]>();
  for (const table of [...tables].sort((a, b) => spots.get(a.id)![1] - spots.get(b.id)![1])) {
    const column = Math.round(spots.get(table.id)![0]);
    columns.set(column, [...(columns.get(column) ?? []), table]);
  }
  const tallOf = (table: Sheet) => SHEET.head + table.fields.length * SHEET.row + SHEET.foot;
  const order = [...columns.keys()].sort((a, b) => a - b);
  const talls = order.map((column) => columns.get(column)!.reduce((sum, table) => sum + tallOf(table) + BETWEEN, -BETWEEN));
  const most = Math.max(0, ...talls);
  const sheets: TablePlan["sheets"] = new Map();
  const columnOf = new Map<string, number>();
  order.forEach((column, i) => {
    let y = EDGE + (most - talls[i]!) / 2;
    for (const table of columns.get(column)!) {
      sheets.set(table.id, { x: EDGE + i * (SHEET.width + GAP), y: num(y), width: SHEET.width, height: tallOf(table) });
      columnOf.set(table.id, i);
      y += tallOf(table) + BETWEEN;
    }
  });

  // every road gets a lane of its own, or they would look like one
  const used = new Map<string, number>();
  const lane = (key: string, step: number) => {
    const n = used.get(key) ?? 0;
    used.set(key, n + 1);
    return (n % 2 ? -1 : 1) * Math.ceil(n / 2) * step;
  };
  let below = EDGE + most;
  const height = (id: string, row: number) => sheets.get(id)!.y + (row < 0 ? SHEET.head / 2 : SHEET.head + (row + 0.5) * SHEET.row);
  const right = (id: string) => sheets.get(id)!.x + SHEET.width;
  let outside = 0;
  const joins = links.map(({ from, to, rows }): Join => {
    const [a, b] = [columnOf.get(from)!, columnOf.get(to)!];
    const [y1, y2] = [height(from, rows[0]), height(to, rows[1])];
    const same = a === b;
    // which side of each table looks at the other one. In one column both use the right side
    const [side1, side2] = same ? [1, 1] : a > b ? [-1, 1] : [1, -1];
    const [x1, x2] = [side1 > 0 ? right(from) : sheets.get(from)!.x, side2 > 0 ? right(to) : sheets.get(to)!.x];
    const gapOf = (column: number, side: number) => (side > 0 ? column : column - 1);
    const laneAt = (x: number, column: number, side: number) => x + side * (side1 === side && x === x1 ? OUT + 10 : GAP - OUT - 10) + lane(`${gapOf(column, side)}`, 13);
    const points: [number, number][] = [[x1, y1]];
    if (same) {
      const x = x1 + OUT + 10 + lane(`${a}`, 13);
      points.push([x, y1], [x, y2]);
      if (a === order.length - 1) outside = Math.max(outside, x + 12 - x1);
    } else if (Math.abs(a - b) === 1) {
      const x = laneAt(x1, a, side1);
      points.push([x, y1], [x, y2]);
    } else {
      // others stand between them, so it goes around below
      below += 20;
      const [p, q] = [laneAt(x1, a, side1), laneAt(x2, b, side2)];
      points.push([p, y1], [p, below], [q, below], [q, y2]);
    }
    points.push([x2, y2]);
    return { from, to, rows, path: draw(points), many: [num(x1 + side1 * 34), num(y1)], one: [num(x2 + side2 * 20), num(y2)] };
  });
  return { width: num(EDGE * 2 + Math.max(0, order.length * (SHEET.width + GAP) - GAP) + outside), height: num(below + EDGE), sheets, joins };
}

/** The same list with one item in another place. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

/** Where a row lands when it is dragged `by` pixels: past the middle of a neighbor it takes its place. */
export function dropPlace(rows: readonly { top: number; height: number }[], from: number, by: number): number {
  const row = rows[from];
  if (!row) return from;
  const middle = row.top + row.height / 2 + by;
  let place = from;
  rows.forEach(({ top, height }, i) => {
    const line = top + height / 2;
    if (i > from && middle > line) place = Math.max(place, i);
    if (i < from && middle < line) place = Math.min(place, i);
  });
  return place;
}

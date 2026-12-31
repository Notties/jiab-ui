export type SortValue = string | number | null | undefined;

const order = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/** A sorted copy. Empty values stay last in both directions, equal rows keep their order. */
export function sortRows<T>(rows: readonly T[], by: (row: T) => SortValue, down = false): T[] {
  return [...rows].sort((a, b) => {
    const x = by(a), y = by(b);
    if (x == null || y == null) return x == null ? (y == null ? 0 : 1) : -1;
    const diff = typeof x === "number" && typeof y === "number" ? x - y : order.compare(String(x), String(y));
    return down ? -diff : diff;
  });
}

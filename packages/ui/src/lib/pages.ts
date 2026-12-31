export type PageSpot = number | "gap";

const around = (middle: number, total: number): PageSpot[] => {
  if (middle <= 4) return [1, 2, 3, 4, 5, "gap", total];
  if (middle >= total - 3) return [1, "gap", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "gap", middle - 1, middle, middle + 1, "gap", total];
};

/**
 * Page numbers to show, always seven once there are gaps.
 * With `before`, the ones that were shown last, they stay as they are for as long as the page is among them. So the number you
 * press stays under the pointer. One step past them, they only move up by one.
 */
export function pageList(page: number, total: number, before: PageSpot[] = []): PageSpot[] {
  if (total <= 7) return Array.from({ length: Math.max(total, 0) }, (_, i) => i + 1);
  if (page <= 1 || page >= total || before.at(-1) !== total) return around(page, total);
  if (before.includes(page)) return before;
  const shown = before.filter((p) => p !== "gap" && p !== 1 && p !== total);
  if (page - 1 === shown.at(-1)) return around(page - 1, total);
  if (page + 1 === shown[0]) return around(page + 1, total);
  return around(page, total);
}

/** A calendar day as "YYYY-MM-DD". No time and no time zone, so a party stays on its day everywhere. */
export type IsoDate = string;

const pad = (n: number, size = 2) => String(n).padStart(size, "0");
const toIso = (d: Date): IsoDate => `${pad(d.getUTCFullYear(), 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const utc = (iso: IsoDate) => new Date(`${iso}T00:00:00Z`);

export const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(+utc(value)) && toIso(utc(value)) === value;

/** Today where the player is, not in UTC. Browser only: the server does not know their day. */
export function localToday(now = new Date()): IsoDate {
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + days);
  return toIso(d);
}

export const daysInMonth = (iso: IsoDate) => {
  const d = utc(iso);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
};

/** Same day in another month. January 31 plus one month is the last day of February. */
export function addMonths(iso: IsoDate, months: number): IsoDate {
  const d = utc(iso);
  const first = toIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1)));
  return addDays(first, Math.min(d.getUTCDate(), daysInMonth(first)) - 1);
}

export const startOfMonth = (iso: IsoDate): IsoDate => `${iso.slice(0, 7)}-01`;
export const weekday = (iso: IsoDate) => utc(iso).getUTCDay();

export function clampDate(iso: IsoDate, min?: IsoDate, max?: IsoDate): IsoDate {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/** Weeks of the month, with null where a cell belongs to another month. */
export function monthGrid(iso: IsoDate, weekStartsOn = 0): (IsoDate | null)[][] {
  const first = startOfMonth(iso);
  const lead = (weekday(first) - weekStartsOn + 7) % 7;
  const total = daysInMonth(first);
  const weeks: (IsoDate | null)[][] = [];
  for (let start = 1 - lead; start <= total; start += 7) {
    weeks.push(Array.from({ length: 7 }, (_, i) => (start + i >= 1 && start + i <= total ? addDays(first, start + i - 1) : null)));
  }
  return weeks;
}

export const formatDate = (iso: IsoDate, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...options }).format(utc(iso));

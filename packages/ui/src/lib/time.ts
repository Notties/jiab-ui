/** A time of day as "HH:MM", from "00:00" to "23:59". No date and no time zone. */
export type ClockTime = string;

const pad = (n: number) => String(n).padStart(2, "0");
export const toTime = (minutes: number): ClockTime => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
export const toMinutes = (time: ClockTime) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

/** Servers and browsers do not agree on the narrow space before PM, so it is always a normal one. */
export const formatTime = (time: ClockTime, locale: string) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "numeric", minute: "2-digit" }).format(new Date(toMinutes(time) * 60_000)).replace(/\s/g, " ");

/** Whether people there say 6 PM instead of 18. */
export const isTwelveHour = (locale: string) => new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 === true;

/** The word for before or after noon, such as "PM". */
export const halfOfDay = (locale: string, afternoon: boolean) =>
  new Intl.DateTimeFormat(locale, { timeZone: "UTC", hour: "numeric", hour12: true }).formatToParts(new Date((afternoon ? 13 : 1) * 3_600_000)).find((p) => p.type === "dayPeriod")?.value ?? (afternoon ? "PM" : "AM");

/** Every time that can be picked, in minutes: whole steps from midnight, between `min` and `max`. */
export function timesBetween(step: number, min?: ClockTime, max?: ClockTime): number[] {
  const [from, to] = [min ? toMinutes(min) : 0, max ? toMinutes(max) : 1439];
  return Array.from({ length: Math.ceil(1440 / step) }, (_, i) => i * step).filter((m) => m >= from && m <= to);
}

/** The one that lies closest to `minutes`. */
export const nearest = (times: readonly number[], minutes: number) => times.reduce((best, m) => (Math.abs(m - minutes) < Math.abs(best - minutes) ? m : best), times[0] ?? 0);

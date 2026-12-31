export const countdownUnits = ["day", "hour", "minute", "second"] as const;
export type CountdownUnit = (typeof countdownUnits)[number];

const lengths = { day: 86_400, hour: 3600, minute: 60, second: 1 } as const;

/** Seconds as days, hours, minutes and seconds. Without days the hours go on past 24, and so on. */
export function splitTime(seconds: number, units: readonly CountdownUnit[] = countdownUnits): { unit: CountdownUnit; count: number }[] {
  let rest = Math.max(0, seconds);
  return countdownUnits
    .filter((unit) => units.includes(unit))
    .map((unit) => {
      const count = Math.floor(rest / lengths[unit]);
      rest -= count * lengths[unit];
      return { unit, count };
    });
}

/** The word next to a number, such as "days" or "วัน". */
export const unitWord = (unit: CountdownUnit, count: number, locale: string) =>
  new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).formatToParts(count).filter((p) => p.type === "unit").map((p) => p.value).join("").trim();

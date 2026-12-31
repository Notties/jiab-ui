import { describe, expect, test } from "bun:test";
import { heightOf, scaleOf, shares, slice, softLine, unbroken } from "./chart";
import { cn } from "./cn";
import { normalizeCode } from "./code";
import { splitTime, unitWord } from "./countdown";
import { addDays, addMonths, clampDate, formatDate, isIsoDate, localToday, monthGrid, weekday } from "./date";
import { dropOf, langOf } from "./lang";
import { dropPlace, moveItem } from "./move";
import { addNames, splitNames } from "./names";
import { pageList } from "./pages";
import { sortRows } from "./sort";

describe("dates", () => {
  test("adds days across a year", () => expect(addDays("2026-12-31", 1)).toBe("2027-01-01"));
  test("keeps the last day when a month is shorter", () => {
    expect(addMonths("2027-01-31", 1)).toBe("2027-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2027-03-31", -1)).toBe("2027-02-28");
    expect(addMonths("2026-12-15", 1)).toBe("2027-01-15");
  });
  test("lays out a month in weeks", () => {
    const grid = monthGrid("2026-12-31");
    expect(grid).toHaveLength(5);
    expect(grid[0]).toEqual([null, null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(monthGrid("2026-12-31", 1)[0]?.[1]).toBe("2026-12-01");
  });
  test("knows the weekday, the limits and what a date looks like", () => {
    expect(weekday("2027-01-01")).toBe(5);
    expect(clampDate("2026-01-01", "2026-05-05")).toBe("2026-05-05");
    expect(clampDate("2027-01-01", undefined, "2026-05-05")).toBe("2026-05-05");
    expect(isIsoDate("2027-02-30")).toBe(false);
    expect(isIsoDate("2027-02-28")).toBe(true);
  });
  test("today is the local day", () => expect(localToday(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31"));
  test("speaks the locale", () => {
    expect(formatDate("2026-12-31", "en-US", { dateStyle: "full" })).toBe("Thursday, December 31, 2026");
    expect(formatDate("2026-12-31", "th-TH", { year: "numeric" })).toContain("2569");
  });
});

describe("names", () => {
  test("splits a pasted column", () => expect(splitNames("Ploy\nFern, Ton;Beam\tNam")).toEqual(["Ploy", "Fern", "Ton", "Beam", "Nam"]));
  test("keeps one of each and says which were repeated", () => {
    const r = addNames(["Ploy"], ["ploy", " Fern ", "", "Fern", "น้ำฝน"]);
    expect(r.names).toEqual(["Ploy", "Fern", "น้ำฝน"]);
    expect(r.added).toEqual(["Fern", "น้ำฝน"]);
    expect(r.repeated).toEqual(["Ploy", "Fern"]);
  });
  test("stops at the limit", () => {
    const r = addNames(["A"], ["B", "C", "D"], { max: 2 });
    expect(r.names).toEqual(["A", "B"]);
    expect(r.left).toBe(2);
  });
});

describe("Thai words", () => {
  test("are found, also next to other words", () => {
    expect(langOf("Mali")).toBeUndefined();
    expect(langOf("คุณ Mali")).toBe("th");
    expect(langOf(12)).toBeUndefined();
  });
  test("that stand tall are lowered a little", () => {
    for (const name of ["Mali", "ฝน", "บุญมา", "กุ้ง", "มะลิ", "ฟ้า"]) expect(dropOf(name)).toBe(0);
    for (const name of ["น้ำฝน", "เจี๊ยบ", "ที่รัก", "ใบไม้", "โอ๊ต"]) expect(dropOf(name)).toBe(0.15);
    // a vowel below needs its room too
    expect(dropOf("ครูเจี๊ยบ")).toBe(0);
  });
});

test("room codes are forgiving", () => expect(normalizeCode("nak-22o")).toBe("NAK220"));
test("cn keeps a text size next to a text color", () => {
  expect(cn("text-label text-on-main", "text-title")).toBe("text-on-main text-title");
  expect(cn("bg-main px-4", "bg-coin")).toBe("px-4 bg-coin");
});

describe("pages", () => {
  test("shows every page when there are few", () => {
    expect(pageList(1, 0)).toEqual([]);
    expect(pageList(2, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  test("always has the first, the last and the current page, in seven places", () => {
    for (let page = 1; page <= 20; page++) {
      const list = pageList(page, 20);
      expect(list).toHaveLength(7);
      expect(list).toContain(page);
      expect([list[0], list[6]]).toEqual([1, 20]);
      const numbers = list.filter((p) => p !== "gap");
      expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b));
    }
  });
});

describe("pages, one after the other", () => {
  const walk = (total: number, from: number, by: 1 | -1) => {
    const steps = [{ page: from, list: pageList(from, total) }];
    for (let page = from + by; page >= 1 && page <= total; page += by) steps.push({ page, list: pageList(page, total, steps.at(-1)!.list) });
    return steps;
  };
  test("a number you press stays where it is", () => {
    for (const total of [8, 9, 12, 40])
      for (const { list } of [...walk(total, 1, 1), ...walk(total, total, -1)])
        list.forEach((p, i) => p !== "gap" && expect([total, list, p, pageList(p, total, list)[i]]).toEqual([total, list, p, p]));
  });
  test("the arrows never send the key the other way", () => {
    for (const total of [8, 9, 12, 40])
      for (const by of [1, -1] as const) {
        const spots = walk(total, by === 1 ? 1 : total, by).map(({ page, list }) => list.indexOf(page));
        expect(spots).toEqual([...spots].sort((a, b) => (a - b) * by));
        expect(spots).not.toContain(-1);
      }
  });
  test("starts over when the number of pages changes", () => expect(pageList(6, 20, pageList(6, 12))).toEqual(pageList(6, 20)));
});

describe("sorting rows", () => {
  const rows = [{ n: "Item 10", c: 2 }, { n: "item 9", c: null }, { n: "Item 1", c: 11 }];
  test("reads numbers inside text", () => expect(sortRows(rows, (r) => r.n).map((r) => r.n)).toEqual(["Item 1", "item 9", "Item 10"]));
  test("keeps empty values last both ways and leaves the input alone", () => {
    expect(sortRows(rows, (r) => r.c).map((r) => r.c)).toEqual([2, 11, null]);
    expect(sortRows(rows, (r) => r.c, true).map((r) => r.c)).toEqual([11, 2, null]);
    expect(rows[0]?.n).toBe("Item 10");
  });
});

describe("putting things in order", () => {
  test("moves one item and leaves the input alone", () => {
    const list = ["a", "b", "c", "d"];
    expect(moveItem(list, 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(list, 3, 0)).toEqual(["d", "a", "b", "c"]);
    expect(moveItem(list, 9, 0)).toEqual(list);
    expect(list).toEqual(["a", "b", "c", "d"]);
  });
  test("a row takes a place once its middle is past the middle of that row", () => {
    // the second row is taller, as with a long name
    const rows = [{ top: 0, height: 60 }, { top: 70, height: 90 }, { top: 170, height: 60 }];
    expect(dropPlace(rows, 0, 0)).toBe(0);
    expect(dropPlace(rows, 0, 80)).toBe(0);
    expect(dropPlace(rows, 0, 90)).toBe(1);
    expect(dropPlace(rows, 0, 400)).toBe(2);
    expect(dropPlace(rows, 2, -80)).toBe(2);
    expect(dropPlace(rows, 2, -90)).toBe(1);
    expect(dropPlace(rows, 1, -90)).toBe(0);
    expect(dropPlace([], 0, 10)).toBe(0);
  });
});

describe("countdown", () => {
  test("splits seconds into units", () => {
    expect(splitTime(90_061).map((t) => t.count)).toEqual([1, 1, 1, 1]);
    expect(splitTime(-5).map((t) => t.count)).toEqual([0, 0, 0, 0]);
  });
  test("gives the rest to the biggest unit that is shown", () => {
    expect(splitTime(90_061, ["second", "hour"])).toEqual([{ unit: "hour", count: 25 }, { unit: "second", count: 61 }]);
  });
  test("speaks the locale", () => {
    expect(unitWord("day", 1, "en-US")).toBe("day");
    expect(unitWord("day", 2, "en-US")).toBe("days");
    expect(unitWord("hour", 2, "th-TH")).toBe("ชั่วโมง");
  });
});

describe("charts", () => {
  test("picks round numbers with zero among them", () => {
    expect(scaleOf([4, 7, 18]).ticks).toEqual([0, 5, 10, 15, 20]);
    expect(scaleOf([0.12, 0.31]).ticks).toEqual([0, 0.1, 0.2, 0.3, 0.4]);
    expect(scaleOf([-30, 50]).ticks).toEqual([-40, -20, 0, 20, 40, 60]);
  });
  test("has a scale for nothing, for zeros, and no half people", () => {
    expect(scaleOf([])).toEqual({ min: 0, max: 1, ticks: [0, 1] });
    expect(scaleOf([0, 0]).ticks).toEqual([0, 1]);
    expect(scaleOf([1, 2]).ticks).toEqual([0, 1, 2]);
    expect(heightOf(50, { min: 0, max: 200, ticks: [] })).toBe(25);
  });
  test("draws a soft line that stays between its dots", () => {
    expect(softLine([[0, 50]])).toBe("M0 50");
    const ys = [...softLine([[0, 80], [10, 20], [20, 20], [30, 90]]).matchAll(/[\d.]+ ([\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.min(...ys)).toBe(20);
    expect(Math.max(...ys)).toBe(90);
  });
  test("breaks a line where a value is missing", () => expect(unbroken([1, null, null, 2, 3, null])).toEqual([[1], [2, 3]]));
  test("shares are 100 together", () => {
    expect(shares([1, 1, 1])).toEqual([34, 33, 33]);
    expect(shares([0, 0])).toEqual([0, 0]);
    expect(shares([18, 12, 9, 6]).reduce((a, b) => a + b)).toBe(100);
  });
  test("a slice is never broken, not even a full or a tiny one", () => {
    for (const [from, to] of [[0, 1], [0.4, 0.4001], [0, 0.5]] as const) expect(slice(from, to, 46, 30, 6)).not.toContain("NaN");
  });
});

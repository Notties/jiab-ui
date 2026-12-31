import { describe, expect, test } from "bun:test";
import { sizeOf, takePhotos } from "./photos";
import { formatTime, halfOfDay, isTwelveHour, nearest, timesBetween, toMinutes, toTime } from "./time";

describe("time", () => {
  test("goes to minutes and back", () => {
    for (const time of ["00:00", "09:05", "18:30", "23:59"]) expect(toTime(toMinutes(time))).toBe(time);
  });

  test("the steps start at midnight and stay between the limits", () => {
    expect(timesBetween(15, "10:00", "11:00").map(toTime)).toEqual(["10:00", "10:15", "10:30", "10:45", "11:00"]);
    expect(timesBetween(30, "10:10", "11:20").map(toTime)).toEqual(["10:30", "11:00"]);
    expect(timesBetween(5)).toHaveLength(288);
  });

  test("a time that cannot be picked goes to the closest one", () => {
    const times = timesBetween(15, "10:00", "19:00");
    expect(toTime(nearest(times, toMinutes("12:07")))).toBe("12:00");
    expect(toTime(nearest(times, toMinutes("23:00")))).toBe("19:00");
    expect(nearest([], 5)).toBe(0);
  });

  test("is written the way people there say it", () => {
    expect(formatTime("18:30", "en-US")).toBe("6:30 PM");
    expect(formatTime("18:30", "th-TH")).toStartWith("18:30");
    expect([isTwelveHour("en-US"), isTwelveHour("th-TH")]).toEqual([true, false]);
    expect([halfOfDay("en-US", false), halfOfDay("en-US", true)]).toEqual(["AM", "PM"]);
  });
});

describe("photos", () => {
  const file = (name: string, type = "image/png", size = 10) => new File(["x".repeat(size)], name, { type, lastModified: 1 });
  const [a, b, c] = [file("a.png"), file("b.png"), file("c.png")];

  test("a single one takes the place of the one before", () => {
    expect(takePhotos([a!], [b!], { max: 1 })).toEqual({ files: [b!], problem: undefined });
    expect(takePhotos([a!], [file("x.pdf", "application/pdf")], { max: 1 })).toEqual({ files: [a!], problem: { kind: "type", name: "x.pdf" } });
  });

  test("the ones that fit get in, and the first that does not says why", () => {
    expect(takePhotos([a!], [a!, file("big.png", "image/png", 99), b!, c!], { max: 2, maxSize: 50 })).toEqual({ files: [a!, b!], problem: { kind: "size", name: "big.png" } });
    expect(takePhotos([a!, b!], [c!], { max: 2 }).problem).toEqual({ kind: "count", name: "c.png" });
  });

  test("sizes are easy to say", () => {
    expect([sizeOf(5_000_000), sizeOf(1_540_000), sizeOf(80_000), sizeOf(3)]).toEqual(["5 MB", "1.5 MB", "80 KB", "1 KB"]);
  });
});

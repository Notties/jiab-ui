import { describe, expect, test } from "bun:test";
import { gridStep, lettersOf, levelFrames, newPeekGame, peekOn, ranked, shareOf, shuffled, sliceOnTop, squaresUnder, wheelStop } from "./game";

describe("game", () => {
  test("Thai marks are typed together with their letter", () => {
    expect(lettersOf("น้ำที่")).toEqual(["น้ำ", "ที่"]);
    expect(lettersOf("Hi 👨‍👩‍👧")).toEqual(["H", "i", " ", "👨‍👩‍👧"]);
    expect(lettersOf("เจี๊ยบ มาแล้ว!").join("")).toBe("เจี๊ยบ มาแล้ว!");
  });

  test("the same points share a place", () => {
    const places = ranked([{ id: "a", score: 5 }, { id: "b", score: 9 }, { id: "c", score: 9 }, { id: "d", score: 1 }]).map(({ id, rank }) => id + rank);
    expect(places).toEqual(["b1", "c1", "a3", "d4"]);
    expect(ranked([])).toEqual([]);
  });

  test("shares stay between nothing and everything", () => {
    expect([shareOf(5, 10), shareOf(-2, 10), shareOf(20, 10), shareOf(3, 0)]).toEqual([0.5, 0, 1, 0]);
  });

  test("a new level fills the bar before it starts again", () => {
    expect(levelFrames(3.5, 3.2)).toEqual([{ width: "20%" }, { width: "50%" }]);
    expect(levelFrames(4.1, 3.9)).toEqual([{ width: "90%" }, { width: "100%", offset: 0.55 }, { width: "0%", offset: 0.55 }, { width: "10%" }]);
    expect(levelFrames(3.5, 4.1)).toHaveLength(2);
  });

  test("arrow keys walk through a grid and stop at its edges", () => {
    expect(gridStep("ArrowDown", 1, 10, 4)).toBe(5);
    expect(gridStep("ArrowDown", 7, 10, 4)).toBe(7);
    expect(gridStep("ArrowUp", 2, 10, 4)).toBe(2);
    expect(gridStep("ArrowRight", 9, 10, 4)).toBe(9);
    expect([gridStep("Home", 5, 10, 4), gridStep("End", 5, 10, 4), gridStep("a", 5, 10, 4)]).toEqual([0, 9, 5]);
  });

  test("shuffled cards are the same cards", () => {
    const cards = Array.from({ length: 30 }, (_, i) => i);
    expect(shuffled(cards).sort((a, b) => a - b)).toEqual(cards);
    expect(shuffled([1, 2, 3], () => 0)).toEqual([2, 3, 1]);
    expect(shuffled([])).toEqual([]);
  });

  test("a wheel stops on the slice it was told, and never turns back", () => {
    for (const count of [2, 3, 6, 7, 12]) {
      for (let slice = 0; slice < count; slice++) {
        for (const from of [0, 123.4, 3601]) {
          for (const off of [0, -0.4, 0.4]) {
            const stop = wheelStop(from, slice, count, 720, off);
            expect(sliceOnTop(stop, count)).toBe(slice);
            expect(stop - from).toBeGreaterThanOrEqual(720);
            expect(stop - from).toBeLessThan(1081);
          }
        }
      }
    }
  });

  test("a finger uncovers what is under it", () => {
    expect(squaresUnder(0.5, 0.25, 0.06, 10, 0.5)).toEqual([24, 25]);
    expect(squaresUnder(0.55, 0.25, 0.06, 10, 0.5)).toEqual([25]);
    expect(squaresUnder(0.5, 0.25, 2, 10, 0.5)).toHaveLength(50);
    expect(squaresUnder(-1, -1, 0.1, 10, 0.5)).toEqual([]);
  });

  test("in a game with holes everybody has a hole of their own and leaves again", () => {
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rules = { holes: 9, length: 20000, stay: 1300, traps: 5 };
    let game = newPeekGame;
    let traps = 0;
    const seen = new Set<number>();
    while (game.time < rules.length) {
      game = peekOn(game, 100, rules, random);
      const holes = game.peeks.map(({ hole }) => hole);
      expect(new Set(holes).size).toBe(holes.length);
      expect(game.peeks.every(({ hole, until }) => hole >= 0 && hole < 9 && until > game.time)).toBe(true);
      for (const { id, trap } of game.peeks) if (!seen.has(id)) { seen.add(id); traps += Number(trap); }
    }
    expect(game.peeks).toEqual([]);
    expect(seen.size).toBeGreaterThan(20);
    expect(traps).toBeGreaterThan(0);
    expect(traps).toBeLessThan(seen.size / 2);
  });
});

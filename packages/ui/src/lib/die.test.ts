import { describe, expect, test } from "bun:test";
import { drawDie, turnsTo } from "./die";

describe("die", () => {
  test("every number can look at you, and it is the one that looks at you most", () => {
    for (let n = 1; n <= 6; n++) {
      const [x, y] = turnsTo[n]!;
      for (const turns of [0, 360, 1080]) {
        const { sides } = drawDie({ x: x + turns, y: y - turns, lean: 6 });
        const size = sides.map((side) => {
          if (!side) return 0;
          const [a, b, c, d] = side.match(/-?[\d.]+/g)!.map(Number);
          return a! * d! - b! * c!;
        });
        expect(size.indexOf(Math.max(...size)) + 1).toBe(n);
        // the opposite one is never to be seen
        expect(sides[6 - n]).toBeNull();
      }
    }
  });

  test("one to three faces are to be seen, and none of them the wrong way round", () => {
    for (let x = 0; x < 360; x += 23) {
      for (let y = 0; y < 360; y += 19) {
        const seen = drawDie({ x, y, lean: x % 11 }).sides.filter((side) => side !== null);
        expect(seen.length).toBeGreaterThan(0);
        expect(seen.length).toBeLessThan(4);
        for (const side of seen) {
          const [a, b, c, d] = side.match(/-?[\d.]+/g)!.map(Number);
          expect(a! * d! - b! * c!).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

import { describe, expect, test } from "bun:test";
import { CARD, placeParts, planMap, spread } from "./map";

const part = (id: string, group?: string) => ({ id, group });
const link = (way: string) => {
  const [from, to] = way.split(">");
  return { from: from!, to: to! };
};
const shop = {
  parts: [part("web"), part("gate"), part("users", "s"), part("orders", "s"), part("pay", "s"), part("db"), part("queue"), part("mail")],
  links: ["web>gate", "gate>users", "gate>orders", "gate>pay", "orders>db", "orders>queue", "queue>mail"].map(link),
};

describe("where parts go", () => {
  test("neighbours stand around the place they all want", () => {
    expect(spread([1, 1, 1])).toEqual([0, 1, 2]);
    expect(spread([0, 5])).toEqual([0, 5]);
    expect(spread([2])).toEqual([2]);
  });
  test("what comes first is on the left, and one that follows stays in line", () => {
    const spots = placeParts(shop.parts, shop.links);
    expect(["web", "gate", "orders", "db", "mail"].map((id) => spots.get(id)![0])).toEqual([0, 1, 2, 3, 4]);
    expect(spots.get("web")![1]).toBe(spots.get("gate")![1]);
    expect(spots.get("orders")![1]).toBe(spots.get("gate")![1]);
    expect(spots.get("queue")![1]).toBe(spots.get("mail")![1]);
  });
  test("a circle does not run forever", () => {
    const spots = placeParts([part("a"), part("b"), part("c")], ["a>b", "b>c", "c>a", "b>b"].map(link));
    expect([...spots.values()].map(([x]) => x)).toEqual([0, 1, 2]);
  });
  test("your own place wins", () => expect(placeParts([{ id: "a", at: [3, 1.5] }, part("b")], [link("a>b")]).get("a")).toEqual([3, 1.5]));
});

/** Every corner and end of a road, without the round parts. */
const pointsOf = (path: string) => [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);

describe("the plan", () => {
  const maps = {
    shop,
    skip: { parts: ["a", "b", "c", "d"].map((id) => part(id)), links: ["a>b", "b>c", "c>d", "a>d", "a>c", "d>a"].map(link) },
    square: { parts: [{ id: "a", at: [0, 0] as const }, { id: "b", at: [0, 1] as const }, { id: "c", at: [0, 2] as const }, { id: "d", at: [1, 1] as const }], links: ["a>b", "b>a", "a>c", "c>d", "d>a"].map(link) },
  };
  for (const [name, { parts, links }] of Object.entries(maps)) {
    test(`${name}: cards never overlap, and all is on the board`, () => {
      const { cards, roads, groups, width, height } = planMap(parts, links);
      const all = [...cards.values()];
      all.forEach(([x, y], i) => {
        expect(x - CARD.width / 2).toBeGreaterThan(0);
        expect(x + CARD.width / 2).toBeLessThan(width);
        expect(y - CARD.height / 2).toBeGreaterThan(0);
        expect(y + CARD.height / 2).toBeLessThan(height);
        for (const [x2, y2] of all.slice(i + 1)) expect(Math.abs(x - x2) >= CARD.width || Math.abs(y - y2) >= CARD.height).toBe(true);
      });
      for (const [x, y] of roads.flatMap((road) => pointsOf(road.path))) {
        expect(x > 0 && x < width && y > 0 && y < height).toBe(true);
      }
      for (const group of groups) expect(group.x > 0 && group.y > 0 && group.x + group.width < width && group.y + group.height < height).toBe(true);
      expect(JSON.stringify(roads)).not.toMatch(/NaN|null|Infinity/);
    });
    test(`${name}: no road goes through a card`, () => {
      const { cards, roads } = planMap(parts, links);
      for (const road of roads) {
        const points = pointsOf(road.path);
        points.slice(1).forEach(([x2, y2], i) => {
          const [x1, y1] = points[i]!;
          for (const [id, [x, y]] of cards) {
            const inside = Math.max(x1, x2) > x - CARD.width / 2 + 1 && Math.min(x1, x2) < x + CARD.width / 2 - 1 && Math.max(y1, y2) > y - CARD.height / 2 + 1 && Math.min(y1, y2) < y + CARD.height / 2 - 1;
            expect(inside, `${road.from} to ${road.to} through ${id}`).toBe(false);
          }
        });
      }
    });
  }
  test("there and back is one road with two arrows", () => {
    const { roads } = planMap([part("a"), part("b")], ["a>b", "b>a"].map(link));
    expect(roads).toHaveLength(1);
    expect(roads[0]).toMatchObject({ both: true, links: [0, 1] });
    expect(roads[0]!.heads.map((head) => Math.abs(head.turn))).toEqual([0, 180]);
  });
  test("a link to nowhere is left out, and nothing at all is fine", () => {
    expect(planMap([part("a")], [link("a>x"), link("a>a")]).roads).toEqual([]);
    expect(planMap([], []).roads).toEqual([]);
  });
});

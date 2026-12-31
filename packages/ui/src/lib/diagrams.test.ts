import { describe, expect, test } from "bun:test";
import { CARD, planMap, type Size } from "./map";
import { planSequence } from "./sequence";
import { planTables, pointsTo } from "./tables";
import { diamondFor, roomFor, roomInDiamond, wideOf } from "./words";

const link = (way: string) => {
  const [from, to] = way.split(">");
  return { from: from!, to: to! };
};
const apart = (a: Size & { x: number; y: number }, b: Size & { x: number; y: number }) => Math.abs(a.x - b.x) >= (a.width + b.width) / 2 || Math.abs(a.y - b.y) >= (a.height + b.height) / 2;

describe("room for words", () => {
  test("signs above and below a letter take no room", () => expect(wideOf("ที่นี้")).toBe(wideOf("ทน")));
  test("lines are about as long as each other", () => {
    const { width, height } = roomFor("Changed my mind", 112);
    expect(height).toBe(40);
    expect(width).toBeLessThan(80);
  });
  test("long words go on in the next line, also in Thai", () => {
    expect(roomFor("Yes", 112).height).toBe(20);
    expect(roomFor("Look into your mail right now", 112).height).toBeGreaterThan(20);
    for (const text of ["Look into your mail right now", "ลูกค้าสั่งกาแฟหนึ่งแก้วแล้วรอที่โต๊ะ"]) expect(roomFor(text, 112).width).toBeLessThanOrEqual(112);
  });
});

describe("a map with words on its roads", () => {
  const parts = ["a", "b", "c", "d", "e"].map((id) => ({ id }));
  const links = ["a>b", "b>a", "b>c", "b>d", "c>e", "d>e", "a>e"].map(link);
  const tags = links.map(() => ({ width: 110, height: 32 }));
  for (const direction of ["right", "down"] as const) {
    test(`${direction}: no word lies on a card or on another word`, () => {
      const plan = planMap(parts, links, { direction, tags });
      const cards = [...plan.cards.values()].map(([x, y]) => ({ x, y, ...CARD }));
      const words = plan.roads.map((road) => ({ ...road.spot, width: 110, height: road.links.length * 32 + (road.links.length - 1) * 14 }));
      words.forEach((word, i) => {
        for (const card of cards) expect(apart(word, card), `${plan.roads[i]!.from} to ${plan.roads[i]!.to}`).toBe(true);
        for (const other of words.slice(i + 1)) expect(apart(word, other), `${plan.roads[i]!.from} to ${plan.roads[i]!.to}`).toBe(true);
        expect(word.x - 55 > 0 && word.x + 55 < plan.width && word.y > 0 && word.y < plan.height).toBe(true);
      });
    });
  }
  test("what goes right without words, goes down the same way", () => {
    const [right, down] = [planMap(parts, links), planMap(parts, links, { direction: "down" })];
    for (const { id } of parts.slice(1)) if (id !== "a") expect(down.cards.get(id)![1]).toBeGreaterThan(down.cards.get("a")![1]);
    expect(down.height).toBeGreaterThan(down.width);
    expect(right.width).toBeGreaterThan(right.height);
  });
});

describe("roads that come together", () => {
  // the life of an order: two ways lead to "off"
  const parts = ["new", "paid", "sent", "done", "off"].map((id) => ({ id }));
  const links = ["new>paid", "paid>sent", "sent>done", "new>off", "paid>off"].map(link);
  const size = { width: 100, height: 32 };
  for (const direction of ["right", "down"] as const) {
    test(`${direction}: each has an arrow of its own when they have words`, () => {
      const { roads } = planMap(parts, links, { direction, tags: links.map(() => size) });
      const [a, b] = roads.filter((road) => road.to === "off").map((road) => road.heads[0]!);
      expect(Math.hypot(a!.x - b!.x, a!.y - b!.y)).toBeGreaterThan(40);
      expect(a!.turn).toBe(b!.turn);
    });
    test(`${direction}: and share one when they have none`, () => {
      const { roads } = planMap(parts, links, { direction });
      const [a, b] = roads.filter((road) => road.to === "off").map((road) => road.heads[0]!);
      expect(a).toEqual(b!);
    });
  }
  test("words on roads that divide stand in one line", () => {
    const { roads } = planMap(["a", "b", "c"].map((id) => ({ id, group: id === "a" ? undefined : "g" })), ["a>b", "a>c"].map(link), { direction: "down", tags: [size, size] });
    expect(roads[0]!.spot.y).toBe(roads[1]!.spot.y);
  });
});

describe("a question that stands on its point", () => {
  const side = 152;
  const parts = [{ id: "ask", size: { width: side, height: side }, pointed: true }, { id: "yes" }, { id: "no" }, { id: "again" }];
  const links = ["ask>yes", "ask>no", "yes>again", "again>ask"].map(link);
  for (const direction of ["right", "down"] as const) {
    test(`${direction}: roads begin at its corners`, () => {
      const plan = planMap(parts, links, { direction, size: { width: 156, height: 84 }, tags: links.map(() => ({ width: 50, height: 32 })) });
      const [x, y] = plan.cards.get("ask")!;
      for (const road of plan.roads.filter(({ from }) => from === "ask")) {
        const [, sx, sy] = /^M(-?[\d.]+) (-?[\d.]+)/.exec(road.path)!.map(Number);
        const [dx, dy] = [Math.abs(sx! - x), Math.abs(sy! - y)];
        // on one axis it is the middle, on the other the edge, or a little further when an arrow is there
        expect(Math.min(dx, dy)).toBeLessThan(1);
        expect(Math.max(dx, dy)).toBeGreaterThanOrEqual(side / 2 - 1);
      }
    });
  }
  test("it grows until its words fit, and no further than it has to", () => {
    expect(diamondFor(["Yes?"])).toBe(140);
    const long = "Did somebody who works here already look at it?";
    expect(diamondFor([long])).toBeGreaterThan(140);
    expect(roomInDiamond(long, diamondFor([long]))).toBeDefined();
    expect(roomInDiamond(long, diamondFor([long]) - 4)).toBeUndefined();
  });
});

describe("a sequence", () => {
  const who = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const calls = [{ from: "a", to: "b" }, { from: "b", to: "c", block: "x" }, { from: "c", to: "c", block: "x" }, { from: "c", to: "a" }, { from: "a", to: "nobody" }];
  const plan = planSequence(who, calls, calls.map(() => ({ width: 150, height: 52 })));
  test("each call is below the one before, and one to nobody is left out", () => {
    expect(plan.roads.map((road) => road.links[0])).toEqual([0, 1, 2, 3]);
    plan.roads.slice(1).forEach((road, i) => expect(road.spot.y - plan.roads[i]!.spot.y).toBeGreaterThanOrEqual(52));
  });
  test("a frame holds its calls and no others, and all is on the board", () => {
    const [block] = plan.blocks;
    expect(plan.blocks).toHaveLength(1);
    expect(plan.roads.map(({ spot }) => spot.y > block!.y && spot.y < block!.y + block!.height)).toEqual([false, true, true, false]);
    expect(block!.x + block!.width).toBeLessThan(plan.width);
    for (const { spot } of plan.roads) expect(spot.x + 75 < plan.width && spot.y + 26 < plan.lines[1]).toBe(true);
  });
  test("arrows stay off the lines, and words off the arrows", () => {
    for (const road of plan.roads) {
      const [head] = road.heads;
      const x = plan.heads.get(road.to)![0];
      expect(Math.abs(head!.x - x)).toBeGreaterThan(10);
      expect(Math.abs(road.spot.x - head!.x) - 75).toBeGreaterThan(15);
    }
  });
  test("nobody and nothing is fine", () => expect(JSON.stringify(planSequence([], [], []))).not.toMatch(/NaN|null|Infinity/));
});

describe("tables", () => {
  const tables = [
    { id: "items", fields: [{ name: "order", to: "orders.id" }, { name: "product", to: "products.id" }, { name: "user", to: "users.id" }] },
    { id: "users", fields: [{ name: "id" }, { name: "boss", to: "users.id" }] },
    { id: "orders", fields: [{ name: "id" }, { name: "user", to: "users" }, { name: "lost", to: "nowhere.id" }] },
    { id: "products", fields: [{ name: "id" }] },
  ];
  const plan = planTables(tables);
  test("what others point to stands on the left", () => {
    const x = (id: string) => plan.sheets.get(id)!.x;
    expect(x("users")).toBeLessThan(x("orders"));
    expect(x("orders")).toBeLessThan(x("items"));
  });
  test("one road for each field that points to a table we know", () => {
    expect(plan.joins.map(({ from, to, rows }) => `${from} ${rows[0]} ${to} ${rows[1]}`)).toEqual(["items 0 orders 0", "items 1 products 0", "items 2 users 0", "users 1 users 0", "orders 1 users -1"]);
    expect(pointsTo("users")).toEqual(["users", undefined]);
  });
  test("tables do not overlap, and all is on the board", () => {
    const all = [...plan.sheets.values()].map(({ x, y, width, height }) => ({ x: x + width / 2, y: y + height / 2, width, height }));
    all.forEach((one, i) => {
      for (const other of all.slice(i + 1)) expect(apart(one, other)).toBe(true);
      expect(one.x + one.width / 2 < plan.width && one.y + one.height / 2 < plan.height).toBe(true);
    });
    for (const [, x, y] of plan.joins.map(({ path }) => path).join("").matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) expect(Number(x) > 0 && Number(x) < plan.width && Number(y) > 0 && Number(y) < plan.height).toBe(true);
    expect(planTables([])).toMatchObject({ joins: [] });
  });
});

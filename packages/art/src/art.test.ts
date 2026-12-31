import { describe, expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { coats } from "./coats";
import { inCoat, islandArt, sitePictures } from "./files";
import { tube } from "./tube";

const folder = new URL("../../../apps/docs/public/art/", import.meta.url);
const pictures = sitePictures(), island = islandArt();
/** Every piece of SVG on the island, with its name. */
const parts: [string, string][] = [
  ...(["friends", "foot", "hats", "cheers"] as const).flatMap((kind) => Object.entries(island[kind]).map(([name, svg]): [string, string] => [`${kind} ${name}`, svg])),
  ...Object.entries(island.props).map(([name, p]): [string, string] => [`prop ${name}`, p.s]),
];

describe("art", () => {
  test("the generated files are up to date. If not, run `bun run art`", async () => {
    expect((await readdir(folder)).sort()).toEqual(Object.keys(pictures).map((name) => `${name}.svg`).sort());
    for (const [name, svg] of Object.entries(pictures)) expect(await Bun.file(new URL(`${name}.svg`, folder)).text(), name).toBe(svg);
    expect(await Bun.file(new URL("../../party-map/src/art.json", import.meta.url)).json()).toEqual(island);
  });
  test("no broken numbers in the paths", () => {
    for (const [name, svg] of [...Object.entries(pictures), ...parts]) expect(svg, name).not.toMatch(/NaN|undefined|Infinity|null/);
  });
  test("every picture on the site is a sticker: a white edge around the dark line", () => {
    for (const [name, svg] of Object.entries(pictures)) {
      const edges = [...svg.matchAll(/ stroke="(#\w+)" stroke-width="([\d.]+)" stroke-linejoin/g)].map(([, color, width]) => [color, Number(width)] as const);
      const [white, ink] = ["#ffffff", "#2d2240"].map((color) => edges.filter(([c]) => c === color).map(([, w]) => w));
      expect(ink!.length, name).toBeGreaterThan(0);
      expect(Math.min(...white!), name).toBeGreaterThan(Math.max(...ink!));
    }
  });
  test("on the island friends and small things have the dark line, scenery does not, and nothing has a white edge", () => {
    const scenery = ["tree", "apple", "cone", "bush", "stage", "photo", "speaker", "present"].map((name) => `prop ${name}`);
    expect(parts.map(([name]) => name)).toEqual(expect.arrayContaining(scenery));
    for (const [name, svg] of parts) {
      expect(svg.includes('stroke="#2d2240"'), name).toBe(!scenery.includes(name));
      expect(svg, name).not.toContain('stroke="#ffffff" stroke-width="45"');
    }
  });
  test("a friend can wear every coat", () => {
    for (const svg of [...Object.values(island.friends), ...Object.values(island.foot)])
      for (const coat of coats) expect(inCoat(svg, coat)).not.toMatch(/[{}]|undefined/);
    for (const [name, svg] of Object.entries(pictures)) expect(svg, name).not.toMatch(/[{}]/);
  });
  test("ids are used once in each picture", () => {
    for (const [name, svg] of [...Object.entries(pictures), ...parts]) {
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size, name).toBe(ids.length);
    }
  });
});

test("a tube starts and ends with a round end of its own size", () => {
  const d = tube([[0, 0, 4], [20, 0, 4], [40, 0, 2]]);
  expect(d).toStartWith("M0 4");
  expect(d).toContain("A2 2 0 0 0");
  expect(d).toEndWith("A4 4 0 0 0 0 4z");
});

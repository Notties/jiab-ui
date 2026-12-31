import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ColorIcon } from "../color-icons/icon";
import { cursorDrawing, cursorSvg, cursorValue } from "./cursor-art";
import { cursorNames } from "./cursor-names";

const all = [...cursorNames, "pressed" as const];
const css = readFileSync(join(import.meta.dir, "../cursors.css"), "utf8");
const numbers = (text: string) => [...text.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]!);

describe("cursors", () => {
  test("all 34 of CSS are there once, each with a drawing of its own and a Tailwind class", () => {
    expect(cursorNames).toHaveLength(34);
    expect(new Set(all.map((name) => cursorSvg(cursorDrawing(name), 32))).size).toBe(35);
    const classes = [...css.matchAll(/^@utility cursor-([\w-]+) \{ cursor: var\(--jiab-cursor-([\w-]+), ([\w-]+)\); \}$/gm)].map((m) => m.slice(1));
    expect(classes.map(([name]) => name!).sort()).toEqual([...cursorNames].sort());
    for (const [name, variable, fallback] of classes) expect([variable, fallback]).toEqual([name, name]);
  });

  test("the spot that points is on the picture, and does not move when the finger bends", () => {
    for (const name of all) for (const v of cursorDrawing(name).spot) expect(v > 0 && v < 100).toBe(true);
    expect(cursorDrawing("pressed").spot).toEqual(cursorDrawing("pointer").spot);
  });

  test("the value is a file the browser can read, with its own cursor to fall back on", () => {
    for (const size of [26, 32, 48]) for (const name of all) {
      const [, file, x, y, fallback] = /^url\("data:image\/svg\+xml,([^"]+)"\) (\d+) (\d+), ([\w-]+)$/.exec(cursorValue(name, size))!;
      expect(fallback).toBe(name === "pressed" ? "pointer" : name);
      expect(Math.max(Number(x), Number(y))).toBeLessThan(size);
      const svg = decodeURIComponent(file!);
      expect(svg).toStartWith(`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'`);
      expect(svg).not.toMatch(/var\(|undefined|NaN/);
    }
  });

  test("the file has the same shapes as the picture on a page", () => {
    for (const name of all) {
      const drawing = cursorDrawing(name);
      expect(numbers(cursorSvg(drawing, 32))).toEqual(numbers(renderToStaticMarkup(<ColorIcon drawing={drawing} />)));
    }
  });

  test("it takes the colors of the theme, and a cursor in the main color has cuffs in another", () => {
    const read = (name: string) => (name === "--jiab-main" ? " rgb(1 2 3)" : "");
    expect(cursorSvg(cursorDrawing("pointer"), 32, undefined, read)).toContain('"rgb(1 2 3)"');
    expect(cursorDrawing("pointer", "chick", "main").pieces.map((p) => p.color)).toEqual(["tone", "gold"]);
    expect(cursorDrawing("pointer").pieces.map((p) => p.color)).toEqual(["tone", "main"]);
  });
});

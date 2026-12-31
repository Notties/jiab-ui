import { describe, expect, test } from "bun:test";
import { createTheme, defaultTheme, themes } from "@jiab-ui/tokens";
import { renderToStaticMarkup } from "react-dom/server";
import { drawings } from "./drawings";
import { iconFile, iconModule, iconsModule, svgFile, svgName } from "./export";
import { colorIconGroups } from "./groups";
import type { Drawing } from "./icon";
import * as icons from "./index";
import { arc, bar, box, poly } from "./shapes";

const list = Object.entries(drawings) as [string, Drawing][];
const here = (path: string) => Bun.file(new URL(path, import.meta.url)).text();

describe("shapes", () => {
  test("a corner is rounded, but never past the middle of a side", () => {
    expect(poly([[0, 0], [10, 0], [10, 10]], 2)).toStartWith("M1.4 1.4Q0 0 2 0L8 0Q10 0 10 2");
    expect(poly([[0, 0], [10, 0], [10, 10]], 99)).toContain("Q0 0 5 0");
  });
  test("a bar has its width on both sides of the line", () => expect(bar([[0, 0], [10, 0]], 4, 0)).toBe("M0 -2L10 -2L10 2L0 2z"));
  test("a box without corners stays square", () => expect(box(1, 2, 3, 4)).toBe("M1 2H4V6H1z"));
  test("a long arc takes the long way round", () => {
    expect(arc(50, 50, 20, 4, 0, 90)).toContain("A22 22 0 0 1");
    expect(arc(50, 50, 20, 4, 0, 270)).toContain("A22 22 0 1 1");
  });
});

describe("color icons", () => {
  test("the generated files are up to date. If not, run `bun run icons`", async () => {
    expect(await here("icons.ts")).toBe(iconsModule(list.map(([name]) => name)));
    for (const [name, drawing] of list) {
      expect(await here(`icons/${iconFile(name)}.ts`), name).toBe(iconModule(name, drawing));
      for (const look of ["line", "sticker"] as const) expect(await here(`../../svg/${look}/${svgName(name)}`), `${look} ${name}`).toBe(svgFile(name, drawing, look));
    }
  });
  test("every icon is in one group", () => expect(Object.values(colorIconGroups).flat().sort()).toEqual(Object.keys(drawings).sort() as never));
  test("no broken numbers in the paths", () => {
    for (const [name, drawing] of list) expect(JSON.stringify(drawing), name).not.toMatch(/NaN|undefined|Infinity|null/);
  });
  test("without a theme around it, an icon has the colors of the default theme", () => {
    const t = createTheme(themes[defaultTheme]);
    const svg = renderToStaticMarkup(<icons.HeartColorIcon tone="main" look="sticker" />);
    for (const name of ["main", "main-lip", "dark", "lip"] as const) expect(svg).toContain(`var(--jiab-${name}, ${t[name]})`);
  });
  test("a file needs nothing from the page around it", () => {
    for (const [name, drawing] of list) expect(svgFile(name, drawing, "sticker"), name).not.toMatch(/var\(|color-mix|<use|currentColor/);
  });
  test("is hidden from screen readers until it has a label", () => {
    expect(renderToStaticMarkup(<icons.HeartColorIcon />)).toContain('aria-hidden="true"');
    const named = renderToStaticMarkup(<icons.HeartColorIcon label="Saved" />);
    expect(named).toContain('role="img" aria-label="Saved"');
    expect(named).not.toContain("aria-hidden");
  });
  test("two of the same icon do not share ids", () => {
    const ids = [...renderToStaticMarkup(<><icons.HeartColorIcon /><icons.HeartColorIcon tone="blue" /></>).matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
  test("the look decides which outlines there are", () => {
    const strokes = (look: "line" | "sticker" | "plain") => [...renderToStaticMarkup(<icons.CoinColorIcon look={look} />).matchAll(/stroke-width="(10|17)"/g)].length;
    expect([strokes("plain"), strokes("line"), strokes("sticker")]).toEqual([0, 1, 3]);
  });
});

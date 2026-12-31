import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import manifest from "../app/manifest";
import sitemap from "../app/sitemap";
import { homeMeta, homeSeo, pageMeta, siteAddress } from "./seo";
import { pages } from "./site";

const root = join(import.meta.dir, "../..");
const all = [homeMeta("en"), homeMeta("th"), ...pages.map(({ href }) => pageMeta(href))];
const picture = (meta: (typeof all)[number]) => (meta.openGraph!.images as { url: string; alt: string }[])[0]!;

describe("what search engines and shared links see", () => {
  test("every page has its own title and address, and a description that fits", () => {
    const titles = all.map((meta) => (typeof meta.title === "string" ? meta.title : JSON.stringify(meta.title)));
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([]);
    expect(new Set(all.map((meta) => meta.alternates!.canonical)).size).toBe(all.length);
    expect(all.filter((meta) => meta.description!.length < 50 || meta.description!.length > 220).map((meta) => [meta.title, meta.description!.length])).toEqual([]);
  });

  test("every shared picture and app icon is there", () => {
    expect(all.filter((meta) => !picture(meta).alt || !existsSync(join(root, "public", picture(meta).url))).map((meta) => picture(meta).url)).toEqual([]);
    expect(manifest().icons!.filter(({ src }) => !existsSync(join(root, "public", src)))).toEqual([]);
  });

  test("the sitemap has every page once, and both home pages know each other", () => {
    const list = sitemap();
    expect(list.map(({ url }) => url)).toEqual([siteAddress, `${siteAddress}/th`, ...pages.map(({ href }) => siteAddress + href)]);
    for (const home of list.slice(0, 2)) expect(home.alternates!.languages).toEqual({ en: siteAddress, th: `${siteAddress}/th`, "x-default": siteAddress });
    expect(homeMeta("th").alternates!.languages).toEqual(homeMeta("en").alternates!.languages);
    expect(homeSeo.th.text).toMatch(/[ก-๙]/);
  });

  test("every page of the docs takes its words from the list of pages", () => {
    const folder = join(root, "src/app/(docs)");
    const files = (readdirSync(folder, { recursive: true }) as string[]).filter((file) => file.endsWith("page.tsx"));
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((file) => !readFileSync(join(folder, file), "utf8").includes("pageMeta("))).toEqual([]);
  });
});

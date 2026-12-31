/**
 * Draws the pictures for shared links and the app icons: `bun run share`.
 * It needs Chrome on this computer. Set CHROME when it is somewhere else.
 */
import { defaultTheme, themes } from "@jiab-ui/tokens";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { componentCount, componentGroups, parts } from "../src/docs/site";

const docs = join(import.meta.dir, "..");
const ui = join(docs, "../../packages/ui");
const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));
if (!chrome) throw new Error("Chrome was not found. Set CHROME to its path.");

const data = (path: string, type: string) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const art = (name: string) => data(join(docs, `public/art/${name}.svg`), "image/svg+xml");
const icon = (name: string) => data(join(ui, `svg/sticker/${name}.svg`), "image/svg+xml");
const { sky, hills } = themes[defaultTheme];

const style = `
@font-face { font-family: Fredoka; font-weight: 300 700; src: url(${data(join(docs, "node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2"), "font/woff2")}) }
@font-face { font-family: Itim; font-weight: 700; src: url(${data(join(ui, "fonts/itim-thai-700.woff2"), "font/woff2")}) }
* { margin: 0; box-sizing: border-box }
body { width: 1200px; height: 630px; overflow: hidden; position: relative; font-family: Fredoka, Itim; color: #2d2240; background: linear-gradient(${sky.join(",")}) }
svg { position: absolute; inset: auto 0 0; width: 1200px }
main { position: absolute; left: 76px; top: 0; height: 520px; width: 640px; display: flex; flex-direction: column; justify-content: center }
.name { position: absolute; left: 70px; top: 44px; display: flex; align-items: center; gap: 14px; font-weight: 700; font-size: 38px }
.name img { width: 66px }
h1 { font-size: 92px; line-height: 1.04; font-weight: 700; text-wrap: balance }
p { margin-top: 20px; font-size: 36px; line-height: 1.35; font-weight: 600; text-wrap: balance }
.art { position: absolute; bottom: 34px }`;

interface Card {
  title: string;
  text: string;
  /** Pictures with their width and place from the left, from the back to the front. */
  art: readonly (readonly [src: string, width: number, left: number])[];
}

const three = (left: string, middle: string, right: string): Card["art"] => [[left, 215, 690], [right, 215, 960], [middle, 285, 795]];
const friends: Card["art"] = [[art("otter"), 235, 660], [art("gecko"), 230, 955], [art("chick"), 290, 790]];
const setTitles: Record<(typeof componentGroups)[number]["id"], string> = { basics: "Basic components", forms: "Form components", web: "Website components", party: "Party components", game: "Game components", diagrams: "Diagram components" };
const inSet: Record<(typeof componentGroups)[number]["id"], Card["art"]> = {
  basics: three(icon("star"), icon("heart"), icon("bell")),
  forms: three(icon("calendar"), icon("pencil"), icon("check")),
  web: three(icon("cookie"), icon("globe"), icon("chart")),
  party: three(icon("gift"), icon("party-popper"), icon("cake")),
  game: three(icon("dice"), icon("trophy"), icon("mystery-box")),
  diagrams: three(icon("server"), icon("map"), icon("database")),
};

const cards: Record<string, Card> = {
  home: { title: "Jiab UI", text: "Warm, round React components for websites, small games and parties.", art: friends },
  "home-th": { title: "Jiab UI", text: "คอมโพเนนต์ React กลมมน อบอุ่น สำหรับเว็บ เกมเล็ก ๆ และงานปาร์ตี้", art: friends },
  start: { title: "Get started", text: "Install it, pick a theme and use your first component.", art: three(icon("book"), icon("rocket"), icon("wand")) },
  foundations: { title: "Foundations", text: "Colors, letters, surfaces and icons that belong together.", art: three(icon("sun"), icon("palette"), icon("rainbow")) },
  components: { title: `${componentCount} React components`, text: "For websites, forms, parties, games and diagrams.", art: three(icon("gamepad"), icon("box"), icon("heart")) },
  pages: { title: "Ready\u2011made pages", text: "Sign in, prices, a profile and a dashboard. Copy one and go.", art: three(icon("key"), icon("laptop"), icon("chart")) },
  examples: { title: "Live examples", text: "A shop, a game, a gift draw and an island. All of them work.", art: [[art("kitty"), 215, 690], [art("duck"), 205, 972], [art("gift"), 235, 825]] },
  ...Object.fromEntries(componentGroups.map(({ id, pages }) => [id, { title: setTitles[id], text: pages.slice(0, 5).map((page) => page.title).join(", ") + (pages.length > 5 ? " and more." : "."), art: inSet[id] }])),
};
for (const { id } of parts) if (!cards[id]) throw new Error(`The part ${id} has no picture in scripts/share.ts`);

const scene = ({ title, text, art }: Card, isHome: boolean) => `<!doctype html><meta charset="utf-8"><style>${style}</style>
<svg viewBox="0 0 1200 210"><path d="M0 60C260 0 560 20 800 70S1080 90 1200 40V210H0z" fill="${hills[0]}"/><path d="M0 130C300 80 620 95 860 130S1100 150 1200 118V210H0z" fill="${hills[1]}"/></svg>
${isHome ? "" : `<div class="name"><img src="${icon("chick")}">Jiab UI</div>`}
<main${isHome ? "" : ' style="top:50px"'}><h1${isHome ? ' style="font-size:150px"' : ""}>${title}</h1><p>${text}</p></main>
${art.map(([src, width, left]) => `<img class="art" src="${src}" style="width:${width}px;left:${left}px">`).join("")}`;

const appIcon = (size: number) => `<!doctype html><style>*{margin:0}body{width:${size}px;height:${size}px;display:grid;place-items:center;overflow:hidden;background:linear-gradient(${sky.join(",")})}img{width:80%}</style><img src="${icon("chick")}">`;

const work = mkdtempSync(join(tmpdir(), "jiab-share-"));
async function draw(name: string, html: string, out: string, width: number, height: number) {
  const page = join(work, `${name}.html`);
  writeFileSync(page, html);
  const run = Bun.spawn([chrome!, "--headless=new", "--hide-scrollbars", "--force-device-scale-factor=1", `--user-data-dir=${join(work, name)}`, `--window-size=${width},${height}`, "--virtual-time-budget=2000", `--screenshot=${out}`, pathToFileURL(page).href], { stdout: "ignore", stderr: "ignore" });
  await run.exited;
  if (!existsSync(out)) throw new Error(`Chrome did not draw ${out}`);
}

mkdirSync(join(docs, "public/share"), { recursive: true });
const only = process.argv.slice(2);
const jobs: (() => Promise<void>)[] = [
  ...Object.entries(cards).map(([id, card]) => () => draw(id, scene(card, id.startsWith("home")), join(docs, `public/share/${id}.jpg`), 1200, 630)),
  ...[192, 512].map((size) => () => draw(`icon-${size}`, appIcon(size), join(docs, `public/icon-${size}.png`), size, size)),
  () => draw("apple", appIcon(180), join(docs, "src/app/apple-icon.png"), 180, 180),
];
try {
  if (only.length) for (const id of only) await draw(id, scene(cards[id]!, id.startsWith("home")), join(docs, `public/share/${id}.jpg`), 1200, 630);
  // two at a time, a small computer has to keep up
  else await Promise.all([0, 1].map(async () => { for (let job = jobs.shift(); job; job = jobs.shift()) await job(); }));
} finally {
  await Bun.sleep(300);
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}

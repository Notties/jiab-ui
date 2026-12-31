/** Every picture is turned into pixels once, before the island opens. After that, drawing only copies pixels. */
import art from "./art.json";
import { BODY, bodySvg, coats, FOOT, footSvg, friendKinds, giftArt, hats, hatSvg, propSize, propSvg, svgUrl, type FriendKind, type Look, type PropName } from "./look";

export const FONT = '"Fredoka Variable", Fredoka, Itim, sans-serif';
export const TAU = Math.PI * 2;
export type Ctx = CanvasRenderingContext2D;

export interface Sprite { image: HTMLCanvasElement; x: number; y: number; w: number; h: number }
export type Icon = keyof typeof art.cheers;

export const cheerSvg = (name: Icon, size = 100) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 92 92" width="${size}" height="${size}">${art.cheers[name]}</svg>`;

export function sheet(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  return [canvas, canvas.getContext("2d")!];
}
export function oval(c: Ctx, x: number, y: number, a: number, b: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, TAU);
  c.fill();
}
export function pill(c: Ctx, x: number, y: number, w: number, h: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
export function heartPath(c: Ctx) {
  c.beginPath();
  c.moveTo(0, 8);
  c.bezierCurveTo(-15, -2, -8, -12, 0, -5);
  c.bezierCurveTo(8, -12, 15, -2, 0, 8);
}

async function picture(svg: string) {
  const image = new Image();
  image.src = svgUrl(svg);
  await image.decode();
  return image;
}

const COLUMNS = 15;
const THING = 144;
/** Where people stand in the sheet of friends: 0 is you. */
class FriendSheet {
  readonly near: HTMLCanvasElement;
  readonly far: HTMLCanvasElement;
  readonly farW: number;
  readonly farH: number;
  private readonly nearCtx: Ctx;
  private readonly farCtx: Ctx;
  constructor(readonly w: number, readonly h: number, count: number) {
    const rows = Math.ceil(count / COLUMNS);
    this.farW = Math.ceil(w / 2);
    this.farH = Math.ceil(h / 2);
    [this.near, this.nearCtx] = sheet(w * COLUMNS, h * rows);
    [this.far, this.farCtx] = sheet(this.farW * COLUMNS, this.farH * rows);
    this.farCtx.imageSmoothingQuality = "high";
  }
  paint(i: number, body: CanvasImageSource, hat: CanvasImageSource | null) {
    const { w, h, farW, farH } = this, x = i % COLUMNS, y = Math.floor(i / COLUMNS);
    this.nearCtx.clearRect(x * w, y * h, w, h);
    this.nearCtx.drawImage(body, x * w, y * h, w, h);
    if (hat) this.nearCtx.drawImage(hat, x * w, y * h, w, h);
    this.farCtx.clearRect(x * farW, y * farH, farW, farH);
    this.farCtx.drawImage(this.near, x * w, y * h, w, h, x * farW, y * farH, farW, farH);
  }
  /** Copies friend i into the box -210, -464, 420, 490 of the current transform. */
  draw(c: Ctx, i: number, width: number) {
    const x = i % COLUMNS, y = Math.floor(i / COLUMNS);
    if (width > this.farW * 1.15) c.drawImage(this.near, x * this.w, y * this.h, this.w, this.h, -210, -BODY.feet, BODY.w, BODY.h);
    else c.drawImage(this.far, x * this.farW, y * this.farH, this.farW, this.farH, -210, -BODY.feet, BODY.w, BODY.h);
  }
}

export interface ArtOptions {
  looks: readonly Look[];
  /** Most device pixels per map unit that will be on screen. */
  scale: number;
  /** Most device pixels per unit of a friend's own picture. */
  friendScale: number;
  onProgress?: (part: number) => void;
}

export class Sprites {
  readonly friends: FriendSheet;
  private readonly things = new Map<string, Sprite>();
  private readonly labels = new Map<string, Sprite>();
  private readonly bodies = new Map<string, HTMLCanvasElement>();
  private labelScale = 2;

  private constructor(options: ArtOptions) {
    const u = Math.min(0.64, options.friendScale);
    this.friends = new FriendSheet(Math.ceil(BODY.w * u), Math.ceil(BODY.h * u), options.looks.length);
  }

  static async load(options: ArtOptions) {
    const s = new Sprites(options), { looks, onProgress } = options, { w, h } = s.friends;
    const jobs: (() => Promise<void>)[] = [];
    const part = (key: string, svg: () => string) => {
      if (s.bodies.has(key)) return;
      const [image, c] = sheet(w, h);
      s.bodies.set(key, image);
      jobs.push(async () => c.drawImage(await picture(svg()), 0, 0, w, h));
    };
    // every friend, coat and hat, so any new look is ready at once
    for (const f of friendKinds) {
      for (const c of coats) part(`${f.value} ${c.value}`, () => bodySvg({ friend: f.value, coat: c.value, hat: "none" }, w, h));
      for (const t of hats) if (t.value !== "none") part(`${f.value} ${t.value} hat`, () => hatSvg({ friend: f.value, coat: "cocoa", hat: t.value }, w, h));
    }
    const thing = (key: string, pw: number, ph: number, svg: string) => {
      const [image, c] = sheet(pw, ph);
      s.things.set(key, { image, x: 0, y: 0, w: image.width, h: image.height });
      jobs.push(async () => c.drawImage(await picture(svg), 0, 0, image.width, image.height));
    };
    for (const name of [...giftArt, "cake", "popper"] as const) thing(name, THING, THING, propSvg(name, THING, THING));
    for (const name in art.cheers) thing(name, THING, THING, cheerSvg(name as Icon, THING));
    for (const { value } of coats) thing(`feet ${value}`, FOOT.w, FOOT.h, footSvg({ friend: "otter", coat: value, hat: "none" }, FOOT.w, FOOT.h));
    thing("feet duck", FOOT.w, FOOT.h, footSvg({ friend: "duck", coat: "cocoa", hat: "none" }, FOOT.w, FOOT.h));
    const scenery: readonly (readonly [PropName, number])[] = [["tree", 0.86], ["apple", 0.86], ["cone", 0.78], ["bush", 0.9], ["photo", 0.86], ["stage", 1], ["speaker", 0.6]];
    for (const [name, size] of scenery) {
      const p = propSize(name), k = size * options.scale, pw = Math.ceil(p.w * k), ph = Math.ceil(p.h * k);
      thing(name, pw, ph, propSvg(name, pw, ph));
    }
    const big = Math.ceil(300 * options.scale);
    thing("present", big, big, propSvg("present", big, big));
    s.drawSmall();

    let done = 0;
    const next = async () => {
      for (let job = jobs.pop(); job; job = jobs.pop()) {
        await job();
        onProgress?.(++done / total);
      }
    };
    const total = jobs.length;
    await Promise.all([1, 2, 3, 4, 5, 6].map(next));
    looks.forEach((look, i) => s.setLook(i, look));
    s.warm();
    return s;
  }

  /** Small shapes used on every friend: a shadow and a soft glow. */
  private drawSmall() {
    const make = (key: string, w: number, h: number, paint: (c: Ctx) => void) => {
      const [image, c] = sheet(w, h);
      paint(c);
      this.things.set(key, { image, x: 0, y: 0, w: image.width, h: image.height });
    };
    make("shadow", 128, 34, (c) => oval(c, 64, 17, 62, 15.8, "rgba(38,24,60,.2)"));
    make("glow", 128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, "rgba(255,220,90,1)");
      g.addColorStop(1, "rgba(255,214,60,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
  }

  /** The first copy from a new sheet can be slow, so make it before the island opens. */
  private warm() {
    const [, c] = sheet(8, 8);
    for (const image of [this.friends.near, this.friends.far, ...[...this.things.values()].map((t) => t.image)]) c.drawImage(image, 0, 0, 8, 8);
    c.getImageData(0, 0, 1, 1);
  }

  setLook(i: number, look: Look) {
    this.friends.paint(i, this.bodies.get(`${look.friend} ${look.coat}`)!, look.hat === "none" ? null : this.bodies.get(`${look.friend} ${look.hat} hat`)!);
  }
  feet(friend: FriendKind, coat: string) { return this.things.get(friend === "duck" ? "feet duck" : `feet ${coat}`)!; }
  thing(name: string) { return this.things.get(name)!; }

  /** Words are drawn once too. The size is in CSS pixels: w and h divided by the scale. */
  label(kind: "name" | "me" | "sign" | "map" | "bubble" | "call", text: string, dpr: number): Sprite {
    if (dpr !== this.labelScale) { this.labels.clear(); this.labelScale = dpr; }
    const key = `${kind} ${text}`, known = this.labels.get(key);
    if (known) return known;
    if (this.labels.size > 320) this.labels.clear();
    const made = this.paintLabel(kind, text, dpr);
    this.labels.set(key, made);
    return made;
  }
  private paintLabel(kind: "name" | "me" | "sign" | "map" | "bubble" | "call", text: string, dpr: number): Sprite {
    const size = { name: 12, me: 12, sign: 21, map: 13, bubble: 15, call: 15 }[kind];
    const font = `600 ${size}px ${FONT}`;
    const [, ruler] = sheet(1, 1);
    ruler.font = font;
    ruler.textBaseline = "middle";
    const { width: words, actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = ruler.measureText(text), bubble = kind === "bubble" || kind === "call", heart = text === "♥";
    const w = Math.ceil(heart ? 40 : bubble ? Math.max(34, words + 22) : words + { name: 14, me: 14, sign: 34, map: 18, bubble: 0, call: 0 }[kind]);
    // Thai vowels and tone marks stand far above the letters: the label grows with them
    const usual = { name: 18, me: 18, sign: 36, map: 24, bubble: 30, call: 30 }[kind], box = heart ? usual : Math.max(usual, Math.ceil(up + down + 5)), h = box + (bubble ? 5 : 0);
    const [image, c] = sheet(w * dpr, h * dpr);
    c.scale(dpr, dpr);
    const fill = { name: "rgba(255,255,255,.92)", me: "#bd4d00", sign: "#2d2240", map: "rgba(45,34,64,.92)", bubble: "#fff", call: "#ff6900" }[kind];
    pill(c, 0, 0, w, box, box / 2, fill);
    if (bubble) {
      c.beginPath();
      c.moveTo(w / 2 - 6, box - 2);
      c.quadraticCurveTo(w / 2, box + 9, w / 2 + 6, box - 2);
      c.fill();
    }
    if (heart) {
      c.translate(w / 2, 16);
      c.fillStyle = "#f0506e";
      heartPath(c);
      c.fill();
    } else {
      c.font = font;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = kind === "name" || kind === "bubble" ? "#2d2240" : "#fff";
      c.fillText(text, w / 2, box > usual ? (box + up - down) / 2 : box / 2 + 0.8);
    }
    return { image, x: 0, y: 0, w, h };
  }
}

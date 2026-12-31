/** The still part of the island. Painted once for near and once for far, then only copied. */
import { DANCE, WORLD } from "./island";
import { oval, pill, sheet, TAU, type Ctx, type Sprite } from "./sprites";

/** The painted area reaches a little past the grass. */
const EDGE = { left: -60, top: -40, w: WORLD.w + 120, h: WORLD.h + 130 };

function squircle(x: number, y: number, a: number, b: number, n: number) {
  const p = new Path2D();
  for (let i = 0; i <= 120; i++) {
    const t = (i / 120) * TAU, q = Math.cos(t), s = Math.sin(t);
    p.lineTo(x + Math.sign(q) * Math.abs(q) ** (2 / n) * a, y + Math.sign(s) * Math.abs(s) ** (2 / n) * b);
  }
  p.closePath();
  return p;
}
const flowers = [[150, 900, "#fff"], [236, 1560, "#ffd95c"], [1440, 860, "#ffd95c"], [1392, 1500, "#fff"], [470, 1880, "#fff"], [1150, 1850, "#ffb3c1"], [560, 850, "#ffb3c1"], [1090, 900, "#fff"]] as const;
const meadow = [[240, 840, 170, 60], [1360, 800, 170, 60], [230, 1340, 140, 54], [1380, 1320, 140, 54], [430, 1790, 200, 64], [1180, 1820, 200, 64]] as const;

function paintIsland(c: Ctx) {
  const beach = squircle(800, 1106, 814, 1096, 7);
  c.lineWidth = 36;
  c.strokeStyle = "rgba(255,255,255,.38)";
  c.stroke(beach);
  for (const [path, color] of [
    [beach, "#dcb27c"], [squircle(800, 1075, 812, 1088, 7), "#ffe9bf"], [squircle(800, 1078, 768, 1044, 6), "#8fb870"], [squircle(800, 1066, 766, 1040, 6), "#bad692"],
  ] as const) { c.fillStyle = color; c.fill(path); }
  for (const [x, y, a, b] of meadow) oval(c, x, y, a, b, "rgba(218,232,186,.5)");
  for (const [x, y, color] of flowers)
    for (const [i, j] of [[0, 0], [26, 12], [-20, 16]] as const) {
      for (let k = 0; k < 5; k++) oval(c, x + i + Math.cos((k * TAU) / 5) * 5.5, y + j + Math.sin((k * TAU) / 5) * 4.4, 4, 3.4, color);
      oval(c, x + i, y + j, 3, 2.6, "#f5a524");
    }
  c.lineCap = c.lineJoin = "round";
  for (const [color, l] of [["#dcc187", 112], ["#f8e5b8", 96]] as const) {
    c.strokeStyle = color;
    c.lineWidth = l;
    c.beginPath();
    c.moveTo(800, 1960);
    c.lineTo(800, 560);
    c.moveTo(340, 500);
    c.quadraticCurveTo(560, 620, 800, 620);
    c.quadraticCurveTo(1040, 620, 1260, 500);
    c.stroke();
    oval(c, 800, 560, l * 3.2, l * 1.35, color);
    oval(c, 800, 1890, l * 1.5, l * 0.86, color);
    pill(c, DANCE.x - 346 - l * 0.3, DANCE.y - 222 - l * 0.3, 692 + l * 0.6, 456 + l * 0.6, 86, color);
  }
  for (let i = 0; i < 14; i++) {
    const y = 712 + i * 92;
    if (y < 1040 || y > 1650) oval(c, 800 + (i % 2 ? 18 : -20), y, 17, 9, "rgba(214,180,120,.45)");
  }
  oval(c, 330, 486, 196, 70, "#ffd3a6");
  oval(c, 330, 482, 190, 66, "#fff1e3");
  oval(c, 1270, 460, 250, 146, "#ffd3a6");
  oval(c, 1270, 455, 244, 140, "#fff1e3");
}

/** A piece of ground that is painted again only when what it shows changes. */
class Patch {
  readonly image: HTMLCanvasElement;
  private readonly c: Ctx;
  private shown = "";
  constructor(readonly x: number, readonly y: number, readonly w: number, readonly h: number, private readonly scale: number) {
    [this.image, this.c] = sheet(w * scale, h * scale);
  }
  show(key: string, paint: (c: Ctx) => void) {
    if (key === this.shown) return;
    this.shown = key;
    const { c, scale } = this;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.image.width, this.image.height);
    c.setTransform(scale, 0, 0, scale, -this.x * scale, -this.y * scale);
    paint(c);
  }
}

const strong = ["#fbafbc", "#f8d179", "#83c7f0", "#add68f", "#bdaff2"], pale = ["#fdd3da", "#fbe5b3", "#bfe2f8", "#d2e9c2", "#dcd4f9"];

export class Background {
  private readonly near: HTMLCanvasElement;
  private readonly far: HTMLCanvasElement;
  private readonly floor: Patch;
  private readonly ring: Patch;
  private sea: CanvasGradient | null = null;
  private seaHeight = 0;

  constructor(readonly scale: number) {
    // 4096 px is the largest picture every phone can hold
    const near = Math.min(scale, 4096 / EDGE.h, 1.8);
    const paint = (k: number) => {
      const [image, c] = sheet(EDGE.w * k, EDGE.h * k);
      c.setTransform(k, 0, 0, k, -EDGE.left * k, -EDGE.top * k);
      paintIsland(c);
      return image;
    };
    this.near = paint(near);
    this.far = paint(near * 0.4);
    const { x, y, a, b } = DANCE;
    this.floor = new Patch(x - a - 20, y - b - 20, a * 2 + 40, b * 2 + 50, Math.min(near, 1.4));
    this.ring = new Patch(1270 - 236, 455 - 6, 472, 142, Math.min(near, 1.4));
  }

  /** Sea first, in screen space. */
  drawSea(c: Ctx, w: number, h: number) {
    if (!this.sea || this.seaHeight !== h) {
      this.seaHeight = h;
      this.sea = c.createLinearGradient(0, 0, 0, h);
      ["#93dfe9", "#6cc6e4", "#58b2dd"].forEach((color, i) => this.sea!.addColorStop(i / 2, color));
    }
    c.fillStyle = this.sea;
    c.fillRect(0, 0, w, h);
  }

  /** Then the island, in map space. Only the part on screen is copied. */
  draw(c: Ctx, view: { left: number; top: number; right: number; bottom: number; scale: number }, now: { beat: number; dancers: number; around: number; need: number }, glow: Sprite | null) {
    const image = view.scale > (this.near.width / EDGE.w) * 0.46 ? this.near : this.far, k = image.width / EDGE.w;
    const x = Math.max(EDGE.left, view.left), y = Math.max(EDGE.top, view.top);
    const w = Math.min(EDGE.left + EDGE.w, view.right) - x, h = Math.min(EDGE.top + EDGE.h, view.bottom) - y;
    if (w > 0 && h > 0) c.drawImage(image, (x - EDGE.left) * k, (y - EDGE.top) * k, w * k, h * k, x, y, w, h);
    const seen = (p: Patch, more = 0) => p.x - more < view.right && p.x + p.w + more > view.left && p.y - more < view.bottom && p.y + p.h + more > view.top;
    if (seen(this.floor, 130)) {
      if (glow && now.dancers >= 8) {
        c.globalAlpha = 0.6;
        c.drawImage(glow.image, DANCE.x - 520, DANCE.y - 400, 1040, 800);
        c.globalAlpha = 1;
      }
      this.floor.show(String(now.beat % 10), (f) => paintFloor(f, now.beat));
      c.drawImage(this.floor.image, this.floor.x, this.floor.y, this.floor.w, this.floor.h);
    }
    if (seen(this.ring)) {
      const lit = Math.min(now.around, now.need);
      this.ring.show(`${lit} ${now.need}`, (f) => paintRing(f, lit, now.need));
      c.drawImage(this.ring.image, this.ring.x, this.ring.y, this.ring.w, this.ring.h);
    }
  }
}

function paintFloor(c: Ctx, beat: number) {
  const { x, y, a, b } = DANCE, w = (a * 2) / 10, k = (b * 2) / 6;
  pill(c, x - a - 18, y - b - 8, a * 2 + 36, b * 2 + 36, 40, "#574599");
  pill(c, x - a - 18, y - b - 18, a * 2 + 36, b * 2 + 36, 40, "#765dcf");
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 10; i++) pill(c, x - a + i * w + 2.5, y - b + j * k + 2.5, w - 5, k - 5, 12, ((i + j + beat) % 2 ? strong : pale)[(i * 2 + j * 3 + beat) % 5]!);
}
function paintRing(c: Ctx, lit: number, need: number) {
  c.lineCap = "round";
  c.lineWidth = 13;
  for (let i = 0; i < need; i++) {
    c.strokeStyle = i < lit ? "#ff6900" : "#eec59e";
    c.beginPath();
    c.ellipse(1270, 455, 222, 122, 0, Math.PI * (0.04 + (0.92 * (i + 0.12)) / need), Math.PI * (0.04 + (0.92 * (i + 0.88)) / need));
    c.stroke();
  }
}

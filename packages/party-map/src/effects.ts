/** Things that fly around for a moment. Objects are used again, so a busy screen makes no garbage. */
import { clamp, DANCE, type Point } from "./island";
import type { Cheer, Person } from "./room";
import { TAU, type Ctx, type Sprites } from "./sprites";

export const MOST_CHEERS = 46;

/** A list that keeps its objects after they are gone. */
class Pool<T> {
  readonly items: T[] = [];
  size = 0;
  constructor(private readonly make: () => T) {}
  add(): T { return (this.items[this.size++] ??= this.make()); }
  drop(i: number) {
    const last = --this.size, gone = this.items[i]!;
    this.items[i] = this.items[last]!;
    this.items[last] = gone;
  }
  clear() { this.size = 0; }
}

interface Float { kind: Cheer | "spark"; who: Person; t: number; dx: number; wave: number; mine: boolean }
interface Paper { x: number; y: number; vx: number; vy: number; turn: number; spin: number; w: number; h: number; color: string; t: number }
interface Mark { kind: "star" | "plus" | "note"; x: number; y: number; t: number; points: number; mine: boolean; color: string }
interface Flight { kind: "heart" | "cake"; from: Person; to: Person; t: number }

const colors = ["#ff6900", "#ffc53d", "#ff8296", "#93d56d", "#5fb0f2", "#a08cf0"], noteColors = ["#fff", "#ffe27a", "#ff9db0"];
const between = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;
const nobody = null as unknown as Person;

export class Effects {
  readonly floats = new Pool<Float>(() => ({ kind: "heart", who: nobody, t: 0, dx: 0, wave: 0, mine: false }));
  private readonly papers = new Pool<Paper>(() => ({ x: 0, y: 0, vx: 0, vy: 0, turn: 0, spin: 0, w: 0, h: 0, color: "", t: 0 }));
  private readonly marks = new Pool<Mark>(() => ({ kind: "star", x: 0, y: 0, t: 0, points: 0, mine: false, color: "" }));
  private readonly flights = new Pool<Flight>(() => ({ kind: "heart", from: nobody, to: nobody, t: 0 }));

  clear() { this.floats.clear(); this.papers.clear(); this.marks.clear(); this.flights.clear(); }

  /** One icon rises from whoever sent it. The oldest go first, yours go last. */
  cheer(kind: Cheer, who: Person, mine: boolean, calm: boolean) {
    const { floats } = this;
    if (calm) for (let i = floats.size - 1; i >= 0; i--) if (floats.items[i]!.who === who) floats.drop(i);
    while (floats.size >= MOST_CHEERS) {
      let oldest = -1, age = -1;
      for (let i = 0; i < floats.size; i++) {
        const f = floats.items[i]!, a = f.mine ? f.t - 100 : f.t;
        if (oldest < 0 || a > age) { oldest = i; age = a; }
      }
      floats.drop(oldest);
    }
    Object.assign(floats.add(), { kind, who, t: 0, dx: between(-10, 10), wave: between(0, 6), mine });
  }
  spark(who: Person, mine: boolean) {
    if (this.floats.size >= (mine ? 60 : 40)) return;
    Object.assign(this.floats.add(), { kind: "spark", who, t: 0, dx: between(-30, 30), wave: 0, mine });
  }
  /** Paper from a point on the screen. */
  burst(x: number, y: number, many: number) {
    for (let i = 0; i < many; i++)
      Object.assign(this.papers.add(), { x: x + between(-20, 20), y: y - 60, vx: between(-150, 150), vy: between(-330, -120), turn: between(0, 6), spin: between(-8, 8), w: between(5, 9), h: between(4, 7), color: pick(colors), t: 0 });
  }
  star(x: number, y: number) { Object.assign(this.marks.add(), { kind: "star", x, y, t: 0 }); }
  plus(x: number, y: number, points: number, mine: boolean) { Object.assign(this.marks.add(), { kind: "plus", x, y, t: 0, points, mine }); }
  note() { Object.assign(this.marks.add(), { kind: "note", x: DANCE.x + between(-0.95, 0.95) * DANCE.a, y: DANCE.y + between(-0.9, 0.5) * DANCE.b, t: 0, color: pick(noteColors) }); }
  fly(kind: "heart" | "cake", from: Person, to: Person) { Object.assign(this.flights.add(), { kind, from, to, t: 0 }); }

  step(dt: number) {
    const { floats, papers, marks, flights } = this;
    for (let i = floats.size - 1; i >= 0; i--) { const f = floats.items[i]!; f.t += dt; if (f.t > (f.kind === "spark" ? 0.55 : 1.7)) floats.drop(i); }
    for (let i = marks.size - 1; i >= 0; i--) { const m = marks.items[i]!; m.t += dt; if (m.t > (m.kind === "star" ? 0.5 : m.kind === "plus" ? 0.9 : 1.6)) marks.drop(i); }
    for (let i = flights.size - 1; i >= 0; i--) { const f = flights.items[i]!; f.t += dt / 0.75; if (f.t >= 1) flights.drop(i); }
    for (let i = papers.size - 1; i >= 0; i--) {
      const p = papers.items[i]!;
      p.t += dt; p.vy += 520 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.turn += p.spin * dt;
      if (p.t > 2.2) papers.drop(i);
    }
  }

  /** In map space, over everybody. `at` gives the smooth position of a person. */
  drawOver(c: Ctx, art: Sprites, size: number, scale: number, calm: boolean, at: (p: Person) => Point) {
    const { floats, marks, flights } = this;
    for (let i = 0; i < floats.size; i++) {
      const f = floats.items[i]!, p = at(f.who), px = p.x, top = p.y - 330 * size;
      if (f.kind === "spark") {
        const e = f.t / 0.55, r = f.mine ? 11 : 7;
        c.globalAlpha = 1 - e * 0.5;
        c.fillStyle = f.mine ? "#ff6900" : "#ffc53d";
        c.beginPath();
        c.arc(px + (800 - px) * e + Math.sin(e * Math.PI) * f.dx, top + (250 - top) * e, r, 0, TAU);
        c.fill();
        continue;
      }
      const a = f.t / 1.7, s = ((f.mine ? 34 : 25) / scale) * (calm || a > 0.12 ? 1 : a / 0.12);
      c.globalAlpha = a > 0.7 ? clamp((1 - a) / 0.3, 0, 1) : 1;
      c.drawImage(art.thing(f.kind).image, px + f.dx + (calm ? 0 : Math.sin(f.t * 3.4 + f.wave) * 9) - s / 2, top - (calm ? 18 : a * 150) - s * 0.9, s, s);
    }
    c.globalAlpha = 1;
    for (let i = 0; i < flights.size; i++) {
      const f = flights.items[i]!, e = f.t * f.t * (3 - 2 * f.t), from = at(f.from), fx = from.x, fy = from.y, to = at(f.to);
      const s = (f.kind === "cake" ? 160 : 190) * size, x = fx + (to.x - fx) * e, y = fy + (to.y - fy) * e - (190 + Math.sin(e * Math.PI) * 170) * size;
      c.drawImage(art.thing(f.kind).image, x - s / 2, y - s / 2, s, s);
    }
    for (let i = 0; i < marks.size; i++) {
      const m = marks.items[i]!;
      if (m.kind === "star") {
        const a = m.t / 0.5;
        c.globalAlpha = 1 - a;
        c.strokeStyle = "#ffc53d";
        c.lineWidth = 6;
        c.lineCap = "round";
        c.beginPath();
        for (let k = 0; k < 8; k++) {
          const x = Math.cos((k * TAU) / 8), y = Math.sin((k * TAU) / 8);
          c.moveTo(m.x + x * (10 + a * 22), m.y + y * (10 + a * 22));
          c.lineTo(m.x + x * (20 + a * 38), m.y + y * (20 + a * 38));
        }
        c.stroke();
      } else if (m.kind === "plus") {
        const a = m.t / 0.9, words = art.label(m.mine ? "call" : "name", `+${m.points}`, 2), k = (m.mine ? 1.5 : 1.15) / scale;
        c.globalAlpha = a > 0.6 ? clamp((1 - a) / 0.4, 0, 1) : 1;
        c.drawImage(words.image, m.x - (words.w * k) / 2, m.y - 90 - (calm ? 0 : a * 46) - (words.h * k) / 2, words.w * k, words.h * k);
      } else {
        const a = m.t / 1.6, x = m.x + Math.sin(m.t * 4) * 8, y = m.y - 60 - a * 80;
        c.globalAlpha = Math.max(0, Math.sin(a * Math.PI));
        c.fillStyle = c.strokeStyle = m.color;
        c.lineWidth = 4;
        c.lineCap = "round";
        c.beginPath();
        c.ellipse(x, y, 7, 5.5, -0.4, 0, TAU);
        c.fill();
        c.beginPath();
        c.moveTo(x + 6, y - 1);
        c.lineTo(x + 6, y - 22);
        c.quadraticCurveTo(x + 14, y - 18, x + 14, y - 10);
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  }

  /** In screen space, over everything. */
  drawPaper(c: Ctx, dpr: number) {
    const { papers } = this;
    for (let i = 0; i < papers.size; i++) {
      const p = papers.items[i]!, cos = Math.cos(p.turn) * dpr, sin = Math.sin(p.turn) * dpr;
      c.setTransform(cos, sin, -sin, cos, p.x * dpr, p.y * dpr);
      c.globalAlpha = clamp((2.2 - p.t) * 2, 0, 1);
      c.fillStyle = p.color;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    c.globalAlpha = 1;
  }
}

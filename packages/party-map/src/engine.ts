/**
 * One canvas and one loop, outside React. The room moves in fixed steps, the drawing blends between them.
 * React hears about changes at most ten times a second.
 */
import { Background } from "./background";
import { aimAt, Camera, smallest, unitScale } from "./camera";
import { Effects } from "./effects";
import { readHud, sameHud, type Hud } from "./hud";
import { clamp, placeAt, placeLabel, places, props, spots, zoneOf, zones, type Place, type Point, type Prop, type Zone } from "./island";
import { FOOT, friendSvg, lookOf, propSize, svgUrl, type Look } from "./look";
import { MAX_PEOPLE } from "./local-room";
import { AutoQuality, FrameTimes, qualitySteps, Stepper, type QualityMode } from "./pace";
import { type Box, type Cheer, type Person, type RoomAction, type RoomEvent, type RoomSource } from "./room";
import { cheerSvg, FONT, pill, Sprites, TAU, type Ctx, type Sprite } from "./sprites";

export type MapSound = "tap" | "pick" | "walk" | "hello" | "love" | "five" | "snap" | "laugh" | "join" | "give" | "draw" | "found" | "gold" | "clap" | "popper" | "count" | "go" | "roll";
export interface EngineOptions {
  onSound?: (name: MapSound, step?: number) => void;
  /** Said by screen readers. */
  onSay?: (text: string) => void;
  /** A friend was tapped. */
  onMeet?: (who: Person) => void;
  /** The group photo is ready. */
  onPhoto?: (photo: { url: string; names: string[] }) => void;
  calm?: () => boolean;
}

/** How one friend moves on screen. The room does not know about any of this. */
class Body {
  stride = 0;
  pace = 0;
  hop = 0;
  breath = Math.random() * 6;
  words: string | null = null;
  wordsFor = 0;
  wordsAge = 0;
  lean = 0;
  readonly at: Point = { x: 0, y: 0 };
}
type Kind = "prop" | "person" | "box" | "present" | "giant" | "halo";
interface Item { y: number; kind: Kind; prop: Prop | null; person: Person | null; box: Box | null }

/** Hats reach higher than ears. */
const tall = (look: Look) => (look.hat === "none" || look.hat === "flower" ? 345 : look.hat === "party" || look.hat === "crown" || look.hat === "beanie" ? 435 : 400);
const cheerSteps: Record<Cheer, MapSound> = { heart: "love", clap: "clap", laugh: "laugh", popper: "popper" };

export class PartyEngine {
  readonly camera = new Camera();
  readonly quality = new AutoQuality();
  /** The last seconds, for the debug menu. */
  readonly times = new FrameTimes();
  /** Work done in each frame, without waiting for the screen. */
  readonly work = new FrameTimes();
  drawn = 0;
  speed = 1;
  far = false;
  private readonly c: Ctx;
  private readonly bodies = Array.from({ length: MAX_PEOPLE + 1 }, () => new Body());
  private readonly effects = new Effects();
  private readonly stepper = new Stepper();
  private readonly pool: Item[] = [];
  private readonly items: Item[] = [];
  private background: Background | null = null;
  private art: Sprites | null = null;
  private dpr = 1;
  private frame = 0;
  private last = 0;
  private running = false;
  private clock = 0;
  private jobs: { at: number; run: () => void }[] = [];
  private pinAt = -1;
  private readonly pin: Point = { x: 0, y: 0 };
  private friend: Person | null = null;
  private zone: Zone | null = null;
  private zoneFor = 0;
  private photoCount = 0;
  private snap: Person[] | null = null;
  private cheerAt = -9;
  private hud: Hud;
  private hudAt = 0;
  private readonly tell = new Set<() => void>();
  private readonly stopListening: () => void;
  private readonly calm: () => boolean;

  constructor(private readonly canvas: HTMLCanvasElement, readonly room: RoomSource, private readonly options: EngineOptions = {}) {
    this.c = canvas.getContext("2d", { alpha: false })!;
    this.calm = options.calm ?? (() => false);
    this.hud = this.nowHud();
    this.stopListening = room.listen((e) => this.hear(e));
  }

  /** Makes every picture. Nothing is drawn before this is done. */
  async load(onProgress?: (part: number) => void) {
    this.measure();
    const dpr = Math.min(2, devicePixelRatio || 1), k = unitScale(this.camera.screen);
    const looks = [this.room.state.me.look, ...Array.from({ length: MAX_PEOPLE - 1 }, (_, i) => lookOf(i))];
    await Promise.all([document.fonts.load(`600 16px "Fredoka Variable"`), document.fonts.load("600 16px Itim", this.room.state.me.name)]).catch(() => {});
    const art = await Sprites.load({ looks, scale: Math.min(2.2, k * dpr * 1.08), friendScale: 0.24 * k * dpr * 1.1, onProgress });
    this.background = new Background(k * dpr * 1.08);
    this.art = art;
    this.camera.jump();
  }

  /* ---------- the loop ---------- */
  start() {
    if (this.running) return;
    this.running = true;
    document.addEventListener("visibilitychange", this.wake);
    this.wake();
  }
  stop() {
    this.running = false;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    document.removeEventListener("visibilitychange", this.wake);
  }
  destroy() { this.stop(); this.stopListening(); this.tell.clear(); }
  private readonly wake = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    if (!this.running || document.hidden) return;
    this.last = 0;
    this.quality.restart();
    this.frame = requestAnimationFrame(this.tick);
  };
  private readonly tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const start = performance.now(), ms = this.last ? now - this.last : 0;
    this.last = now;
    if (ms) {
      this.times.add(ms);
      if (this.quality.add(ms)) this.measure();
    }
    // a long pause is dropped, not replayed
    const dt = Math.min(0.1, ms / 1000) * this.speed;
    this.stepper.run(dt, (step) => this.room.tick(step));
    this.animate(dt);
    this.draw();
    this.clock += dt;
    if (now >= this.hudAt) { this.hudAt = now + 100; this.updateHud(); }
    this.work.add(performance.now() - start);
  };

  /** Fits the canvas to its box and to the quality step. */
  measure() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.camera.screen = { w, h };
    this.dpr = Math.min(qualitySteps[this.quality.step]!.dpr, devicePixelRatio || 1);
    const pw = Math.round(w * this.dpr), ph = Math.round(h * this.dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) { this.canvas.width = pw; this.canvas.height = ph; }
  }
  setQuality(mode: QualityMode) { this.quality.set(mode); this.measure(); }

  /* ---------- for React ---------- */
  readonly subscribe = (listener: () => void) => { this.tell.add(listener); return () => { this.tell.delete(listener); }; };
  readonly getHud = () => this.hud;
  private nowHud() {
    return readHud(this.room.state, { far: this.far, friend: !!this.friend, zone: this.zone, zoneFor: this.zoneFor, tapsEach: this.room.tapsEach, photoCount: this.photoCount });
  }
  private updateHud() {
    const next = this.nowHud();
    if (sameHud(next, this.hud)) return;
    const card = next.card?.title;
    if (card && card !== this.hud.card?.title && this.room.state.prize?.step !== "roll") this.options.onSay?.([card, next.card?.text].filter(Boolean).join(". "));
    this.hud = next;
    for (const f of this.tell) f();
  }

  /* ---------- what you do ---------- */
  send(action: RoomAction) {
    this.room.send(action);
    if (action.type === "seat" || action.type === "mode") this.pinAt = -1;
    if (action.type === "mode") this.setFar(false);
    this.hudAt = 0;
  }
  walkTo(p: Point, by?: string, hurry?: boolean) {
    const { state } = this.room;
    if (state.prize || state.photo || state.me.onStage) return;
    this.send({ type: "go", x: p.x, y: p.y, hurry });
    this.pin.x = state.me.tx;
    this.pin.y = state.me.ty;
    this.pinAt = this.clock;
    if (by) this.options.onSay?.(`Walking to ${by}`);
  }
  visit(place: Place) {
    const [x, y] = placeAt(place);
    this.setFar(false);
    this.walkTo({ x: x + Math.random() * 20 - 10, y: y + Math.random() * 8 - 4 }, place);
  }
  nearestBox(): Box | null {
    const { me, boxes } = this.room.state;
    let best: Box | null = null, near = Infinity;
    for (const b of boxes) { const d = Math.hypot(b.x - me.x, b.y - me.y); if (d < near) { near = d; best = b; } }
    return best;
  }
  walkToBox() {
    const { state } = this.room, box = this.nearestBox(), hurry = state.mode === "draw" && !state.away;
    if (box) this.walkTo({ x: box.x, y: box.y + 2 }, "the nearest box", hurry);
    else if (state.mode === "draw") this.walkTo({ x: 800, y: 1420 }, undefined, hurry);
  }
  /** Shows the whole island, or follows you again. */
  setFar(on: boolean) {
    if (this.far === on) return;
    this.far = on;
    this.hudAt = 0;
    this.options.onSay?.(on ? "Showing the whole island" : "Following you");
  }
  /** Holds on to a friend while a sheet about them is open. */
  setFriend(who: Person | null) {
    if (who === this.friend) return;
    this.friend = who;
    if (who) this.setFar(false);
    this.send({ type: "hold", who });
  }
  setMe(name: string, look: Look) { this.room.setMe(name, look); this.art?.setLook(0, look); }

  /** One press on the map, in CSS pixels from its corner. */
  press(sx: number, sy: number) {
    const { state } = this.room;
    if (state.prize) { this.send({ type: "tap" }); return; }
    const p = this.camera.toMap(sx, sy), size = this.size();
    if (this.far) {
      for (const place of places) {
        const [x, y] = placeLabel(place);
        if (Math.abs(this.camera.toScreenX(x) - sx) < 48 && Math.abs(this.camera.toScreenY(y) - sy) < 22) { this.visit(place); return; }
      }
    } else if (state.mode === "free") {
      let hit: Person | null = null;
      for (const q of state.people)
        if (q !== state.me && Math.abs(q.x - p.x) < 110 * size && p.y < q.y + 20 * size && p.y > q.y - 360 * size && (!hit || q.y > hit.y)) hit = q;
      if (hit) { this.options.onMeet?.(hit); return; }
    }
    this.walkTo(p);
    this.options.onSound?.("walk");
  }
  /** Keep a finger down to lead yourself around. */
  drag(sx: number, sy: number) {
    const p = this.camera.toMap(sx, sy), { me } = this.room.state;
    if (Math.hypot(p.x - me.tx, p.y - me.ty) > 14 / this.camera.scale) this.walkTo(p);
  }
  nearestFriend() {
    const { me, people, mode } = this.room.state;
    if (mode !== "free") return;
    let best: Person | null = null, near = Infinity;
    for (const p of people) { const d = Math.hypot(p.x - me.x, p.y - me.y); if (p !== me && d < near) { near = d; best = p; } }
    if (best) this.options.onMeet?.(best);
  }

  /* ---------- what happens in the room ---------- */
  private after(seconds: number, run: () => void) { this.jobs.push({ at: this.clock + seconds, run }); }
  private hop(p: Person) { const b = this.bodies[p.id]!; if (!b.hop) b.hop = 0.001; }
  private say(p: Person, text: string, seconds = 2.2) { const b = this.bodies[p.id]!; b.words = text; b.wordsFor = seconds; b.wordsAge = 0; }
  private burst(x: number, y: number) {
    if (this.calm()) return;
    const sx = this.camera.toScreenX(x), sy = this.camera.toScreenY(y), { w, h } = this.camera.screen;
    if (sx > -60 && sx < w + 60 && sy > -60 && sy < h + 60) this.effects.burst(sx, sy, qualitySteps[this.quality.step]!.extras ? 46 : 18);
  }
  private hear(e: RoomEvent) {
    const { me, draw } = this.room.state, { onSound, onSay } = this.options;
    this.hudAt = Math.min(this.hudAt, this.last + 30);
    switch (e.type) {
      case "reset":
        this.effects.clear();
        this.jobs = [];
        this.friend = null;
        this.zone = null;
        this.photoCount = 0;
        this.snap = null;
        for (const b of this.bodies) { b.words = null; b.hop = 0; b.lean = 0; }
        break;
      case "say": this.say(e.who, e.text, e.seconds); break;
      case "hop": this.hop(e.who); if (e.who === me) onSound?.("hello"); break;
      case "cheer": {
        const mine = e.who === me;
        this.effects.cheer(e.kind, e.who, mine, this.calm());
        this.cheerAt = this.clock;
        if (mine || Math.random() < 0.5) this.hop(e.who);
        if (mine) onSound?.(cheerSteps[e.kind], (me.id + this.room.state.cheers) % 6);
        break;
      }
      case "tap": {
        const mine = e.who === me, { prize } = this.room.state;
        if (mine || Math.random() < 0.4) this.hop(e.who);
        if (!this.calm()) this.effects.spark(e.who, mine);
        if (mine && prize) onSound?.("pick", Math.min(7, Math.floor((prize.power / prize.goal) * 8)));
        break;
      }
      case "found": {
        this.hop(e.who);
        this.effects.star(e.box.x, e.box.y - 30);
        this.effects.plus(e.box.x, e.box.y, e.points, e.who === me);
        if (e.who === me) { onSound?.(e.points > 1 ? "gold" : "found"); onSay?.(`${e.points > 1 ? "Gold box" : "You found a box"}. Score ${me.score}`); }
        break;
      }
      case "together": this.together(e.kind, e.who); break;
      case "bye": onSay?.(`${e.who.name} said bye`); break;
      case "party": this.burst(800 + (Math.random() - 0.5) * 380, 1290); break;
      case "present": this.burst(1230, 340); this.burst(1310, 340); if (me.zone === "Big present") onSound?.("give"); break;
      case "invite": onSound?.("hello"); break;
      case "photo-count": this.photoCount = e.left; onSound?.("count"); break;
      case "photo": this.photoCount = 0; this.snap = e.friends; break;
      case "drawn": onSound?.("draw"); if (draw?.owner === me) { this.setFar(false); onSay?.("Your number was called"); } break;
      case "given": this.burst(e.to.x, e.to.y); onSound?.("give"); break;
      case "count": onSound?.(e.left > 0 ? "count" : "go"); break;
      case "opened": this.burst(760, 250); this.burst(840, 250); onSound?.("give"); break;
      case "rolling": onSound?.("roll"); break;
      case "won": this.after(1.1, () => this.burst(800, 330)); onSound?.("give"); break;
    }
  }
  private together(kind: Extract<RoomEvent, { type: "together" }>["kind"], p: Person) {
    const { me } = this.room.state, { onSound, onSay } = this.options;
    const said = { wave: "You waved at ", five: "High five with ", heart: "You sent love to ", cake: "You shared cake with ", dance: "Dancing with ", walk: "" }[kind];
    onSay?.(kind === "walk" ? `${p.name} is walking with you` : said + p.name);
    if (kind === "wave" || kind === "walk") onSound?.("hello");
    else if (kind === "dance") onSound?.("join");
    else if (kind === "heart") { this.effects.fly("heart", me, p); onSound?.("love"); }
    else if (kind === "cake") { this.effects.fly("cake", me, p); onSound?.("found"); }
    else {
      const mine = this.bodies[me.id]!, theirs = this.bodies[p.id]!;
      this.after(0.7, () => { mine.lean = theirs.lean = 1; });
      this.after(0.9, () => { this.effects.star((me.x + p.x) / 2, Math.max(me.y, p.y) - 250 * this.size()); onSound?.("five"); });
      this.after(1.16, () => { mine.lean = theirs.lean = 0; });
    }
  }

  /* ---------- moving pictures ---------- */
  private readonly smooth = (p: Person) => this.bodies[p.id]!.at;
  /** Friends never get smaller than a fingertip. */
  private size() { return Math.max(this.room.size, smallest(this.room.state.people.length, this.far, this.camera.screen.h) / (420 * this.camera.scale || 1)); }

  private animate(dt: number) {
    const { state } = this.room, { me } = state, a = this.stepper.between, calm = this.calm(), extras = qualitySteps[this.quality.step]!.extras;
    if (this.jobs.length) {
      const due = this.jobs.filter((j) => j.at <= this.clock);
      if (due.length) { this.jobs = this.jobs.filter((j) => j.at > this.clock); for (const j of due) j.run(); }
    }
    for (const p of state.people) {
      const b = this.bodies[p.id]!, x = p.px + (p.x - p.px) * a, y = p.py + (p.y - p.py) * a;
      if (p.walking) { b.stride += Math.hypot(p.x - p.px, p.y - p.py) * 30 * dt / (this.room.size * 46); b.pace = Math.min(1, b.pace + dt * 8); }
      else b.pace = Math.max(0, b.pace - dt * 8);
      b.at.x = x;
      b.at.y = y;
      if (b.hop > 0) { b.hop += dt * 2.1; if (b.hop >= 1) b.hop = 0; }
      if (b.words) { b.wordsFor -= dt; b.wordsAge += dt; if (b.wordsFor <= 0) b.words = null; }
      b.breath += dt * 2.1;
    }
    const dancers = state.crowdAt["Dance floor"];
    if (state.mode === "free" && dancers && extras && !calm && Math.random() < dt * Math.min(8, dancers * 0.4)) this.effects.note();
    this.effects.step(dt);
    const zone = state.mode === "free" ? zoneOf(me) : null;
    if (zone !== this.zone) { this.zone = zone; this.zoneFor = 0; } else this.zoneFor += dt;
    this.camera.follow(aimAt(state, this.camera.screen, this.far, !!this.friend, this.zoneFor), calm ? 1 : 1 - Math.exp(-dt * 5));
  }

  /* ---------- drawing ---------- */
  private item(n: number, kind: Kind, y: number) {
    const i = (this.pool[n] ??= { y: 0, kind, prop: null, person: null, box: null });
    i.kind = kind;
    i.y = y;
    this.items[n] = i;
    return i;
  }
  /** Everything that stands up, from the back to the front. */
  private collect(left: number, top: number, right: number, bottom: number, size: number) {
    const { state } = this.room;
    let n = 0;
    for (const p of props) {
      const { w, h } = propSize(p[0]), half = (w * p[3]) / 2;
      if (p[1] + half < left || p[1] - half > right || p[2] - h * p[3] > bottom || p[2] < top) continue;
      this.item(n++, "prop", p[0] === "stage" ? 399 : p[2]).prop = p;
    }
    const side = 130 * size, over = 460 * size;
    this.drawn = 0;
    for (const p of state.people) {
      const { x, y } = this.bodies[p.id]!.at;
      if (x + side < left || x - side > right || y < top - 20 || y - over > bottom) continue;
      this.drawn++;
      const onStage = Math.abs(x - 800) < 262 && y > 280 && y < 408;
      this.item(n++, "person", onStage ? 400 + (y - 280) / 1000 : y + (p === state.me ? 0.5 : 0)).person = p;
    }
    for (const b of state.boxes) if (b.x > left - 50 && b.x < right + 50 && b.y > top - 20 && b.y < bottom + 90) this.item(n++, "box", b.y).box = b;
    if (right > 1090 && top < 460) this.item(n++, "present", 430);
    if (state.prize) this.item(n++, "giant", 399.5);
    if (this.far) this.item(n++, "halo", this.bodies[state.me.id]!.at.y - 1);
    this.items.length = n;
    // nearly in order already, so this is quick and needs no memory
    const list = this.items;
    for (let i = 1; i < n; i++) {
      const it = list[i]!;
      let j = i - 1;
      while (j >= 0 && list[j]!.y > it.y) { list[j + 1] = list[j]!; j--; }
      list[j + 1] = it;
    }
  }

  private draw() {
    const { c, art, background, camera, dpr } = this;
    if (!art || !background) return;
    const { state } = this.room, { me } = state, { w, h } = camera.screen, scale = camera.scale, S = scale * dpr, calm = this.calm();
    const extras = qualitySteps[this.quality.step]!.extras, size = this.size();
    const left = camera.x - w / 2 / scale, top = camera.y - h / 2 / scale, right = left + w / scale, bottom = top + h / scale;
    const ox = -left * S, oy = -top * S;
    const map = () => c.setTransform(S, 0, 0, S, ox, oy), flat = () => c.setTransform(dpr, 0, 0, dpr, 0, 0);

    flat();
    background.drawSea(c, w, h);
    map();
    background.draw(c, { left, top, right, bottom, scale: S }, { beat: calm ? 0 : Math.floor(this.clock * 1.1), dancers: state.crowdAt["Dance floor"], around: state.crowdAt["Big present"], need: state.present.need }, extras ? art.thing("glow") : null);
    if (!this.far && (state.mode === "free" || state.away))
      for (const z of zones) {
        const [x, y] = spots[z].label;
        if (x < left - 120 || x > right + 120 || y < top - 20 || y > bottom + 20) continue;
        const l = art.label("sign", z === "Big present" ? `${Math.min(state.present.need, state.crowdAt[z])} of ${state.present.need}` : z, 2);
        c.drawImage(l.image, x - l.w / 2, y - 19, l.w, l.h);
      }
    if (this.pinAt >= 0) {
      if (Math.hypot(me.x - me.tx, me.y - me.ty) < 5 || me.onStage) this.pinAt = -1;
      else this.drawPin(c, calm, scale);
    }

    this.collect(left, top, right, bottom, size);
    for (const it of this.items) {
      switch (it.kind) {
        case "person": this.drawPerson(c, art, it.person!, size, S, ox, oy, calm); map(); break;
        case "prop": this.drawProp(c, art, it.prop!); break;
        case "box": this.drawBox(c, art, it.box!, calm, extras); break;
        case "present": this.drawPresent(c, art, calm, extras); map(); break;
        case "giant": this.drawGiant(c, art, calm, extras, S, ox, oy); map(); break;
        case "halo": this.drawHalo(c, calm); break;
      }
    }
    const f = state.draw?.flying;
    if (f) {
      const e = f.t * f.t * (3 - 2 * f.t), a = this.smooth(f.from), b = this.smooth(f.to), s = 190 * size;
      c.drawImage(art.thing(f.art).image, a.x + (b.x - a.x) * e - s / 2, a.y + (b.y - a.y) * e - (110 + Math.sin(e * Math.PI) * 130) * size - s / 2, s, s);
    }
    this.effects.drawOver(c, art, size, scale, calm, this.smooth);
    if (this.snap) { this.takePhoto(S, ox, oy); return; }
    this.drawCheers(c, art, calm, scale);

    flat();
    this.drawNames(c, art, w, h);
    this.drawSign(c, art, w, h);
    this.drawArrow(c, size, scale, calm);
    for (const p of state.people) if (this.bodies[p.id]!.words) this.drawWords(c, art, p, size, scale, calm, w, h);
    if (this.far) this.drawPlaces(c, art);
    this.effects.drawPaper(c, dpr);
  }

  private drawPin(c: Ctx, calm: boolean, scale: number) {
    const a = calm ? 0.5 : ((this.clock - this.pinAt) * 1.6) % 1;
    c.strokeStyle = "#fff";
    c.lineWidth = 3 / scale;
    c.globalAlpha = 1 - a * 0.8;
    c.beginPath();
    c.ellipse(this.pin.x, this.pin.y, (8 + a * 14) / scale, (4 + a * 7) / scale, 0, 0, TAU);
    c.stroke();
    c.globalAlpha = 1;
  }
  private drawHalo(c: Ctx, calm: boolean) {
    const { x, y } = this.smooth(this.room.state.me), a = calm ? 0.4 : (this.clock % 1.4) / 1.4;
    c.strokeStyle = "#ff6900";
    c.lineWidth = 9;
    c.globalAlpha = 1 - a * 0.7;
    c.beginPath();
    c.ellipse(x, y, 46 + a * 40, 22 + a * 20, 0, 0, TAU);
    c.stroke();
    c.globalAlpha = 1;
  }
  private drawProp(c: Ctx, art: Sprites, [name, x, y, s]: Prop) {
    const p = propSize(name), w = p.w * s, h = p.h * s, { me } = this.room.state;
    // never lose yourself behind something
    if (name !== "stage")
      for (const q of [me, this.friend]) if (q && q.y < y && q.y > y - h * 0.98 && Math.abs(q.x - x) < w / 2 + 24) c.globalAlpha = 0.35;
    c.drawImage(art.thing(name).image, x - w / 2, y - h * 0.965, w, h);
    c.globalAlpha = 1;
  }

  private drawPerson(c: Ctx, art: Sprites, p: Person, s: number, S: number, ox: number, oy: number, calm: boolean) {
    const b = this.bodies[p.id]!, dance = p.dancing && !calm && b.pace < 0.1;
    const m = calm ? 0 : dance ? 0.85 : b.pace, step = dance ? this.clock * 7 : b.stride, sway = Math.sin(step), stride = Math.cos(step);
    const hop = b.hop > 0 ? Math.sin(b.hop * Math.PI) : 0, k = s * S;
    const X = b.at.x * S + ox, ground = b.at.y * S + oy, Y = ground - hop * (calm ? 30 : 120) * k;
    const shadow = art.thing("shadow").image, sw = 236 * k * (1 - hop * 0.25), sh = 60 * k * (1 - hop * 0.25);
    c.setTransform(1, 0, 0, 1, X, ground);
    c.drawImage(shadow, -sw / 2, -sh / 2, sw, sh);
    c.setTransform(p.dir * k, 0, 0, k, X, Y);
    const feet = art.feet(p.look.friend, p.look.coat).image;
    for (let q = -1; q <= 1; q += 2) c.drawImage(feet, q * 47 + q * stride * 20 * m - FOOT.w / 2, -14 - FOOT.h / 2 - Math.max(0, q * sway) * 30 * m, FOOT.w, FOOT.h);
    const turn = sway * (dance ? 0.13 : 0.055) * m + b.lean * 0.2, breathe = calm || m > 0.1 ? 0 : Math.sin(b.breath) * 0.012;
    const wide = (1 - breathe - hop * 0.03) * k, high = (1 + breathe + hop * 0.05) * k, cos = Math.cos(turn), sin = Math.sin(turn);
    c.setTransform(p.dir * cos * wide, sin * wide, -p.dir * sin * high, cos * high, X, Y + (-12 - Math.abs(stride) * (dance ? 34 : 16) * m) * k);
    art.friends.draw(c, p.id, 420 * k);
    const holds = p.brings ?? p.got ?? (p.cake > 0 ? "cake" : null);
    if (holds) c.drawImage(art.thing(holds).image, -92, -195, 184, 184);
  }

  private drawBox(c: Ctx, art: Sprites, b: Box, calm: boolean, extras: boolean) {
    const t = Math.min(1, b.age * 3.4), s = 74 * (calm || t >= 1 ? 1 : t * (1.5 - 0.5 * t)), jump = calm ? 0 : Math.abs(Math.sin(this.clock * 2.4 + b.x)) * 9;
    c.drawImage(art.thing("shadow").image, b.x - 30, b.y - 9, 60, 18);
    if (b.gold && extras) c.drawImage(art.thing("glow").image, b.x - 66, b.y - 100, 132, 132);
    c.drawImage(art.thing(b.art).image, b.x - s / 2, b.y - s * 0.94 - jump, s, s);
  }
  /** A present whose lid can lift. The transform is left changed. */
  private drawOpenBox(c: Ctx, image: Sprite, W: number, lift: number, push: number, tilt: number) {
    const { w, h } = image, half = W / 2, open = lift > 0, lid = open ? 0.45 : 0.5;
    c.drawImage(image.image, 0, h / 2, w, h / 2, -half, -half * 0.98, W, half);
    // the dark inside of the box
    if (open) pill(c, -W * 0.3, -half * 1.02, W * 0.6, W * 0.05, W * 0.025, "#4a3399");
    c.translate(push, -half * 0.98 - lift);
    c.rotate(tilt);
    c.drawImage(image.image, 0, 0, w, h * lid, -half, -half, W, W * lid + (open ? 0 : 1));
  }
  private drawPresent(c: Ctx, art: Sprites, calm: boolean, extras: boolean) {
    const { present, crowdAt } = this.room.state, W = 300, open = present.open > 0 ? Math.min(1, (5 - present.open) * 4, present.open * 3) : 0;
    const shake = present.open > 0 || calm ? 0 : present.hold > 0 ? Math.sin(this.clock * 42) * 0.035 : crowdAt["Big present"] > present.need / 2 ? Math.sin(this.clock * 6) * 0.012 : 0;
    c.drawImage(art.thing("shadow").image, 1148, 392, 244, 48);
    c.translate(1270, 430);
    c.rotate(shake);
    if (open && extras) { c.globalAlpha = 0.5 * open; c.drawImage(art.thing("glow").image, -190, -W / 2 - 190, 380, 380); c.globalAlpha = 1; }
    this.drawOpenBox(c, art.thing("present"), W, open * 70, 0, -open * 0.2);
  }
  /** The big prize on the stage. It grows and shakes as the power goes up. */
  private drawGiant(c: Ctx, art: Sprites, calm: boolean, extras: boolean, S: number, ox: number, oy: number) {
    const z = this.room.state.prize!, q = z.power / z.goal, go = z.step === "go", early = z.step === "ready" || z.step === "count";
    const alpha = z.step === "win" ? Math.max(0, 1 - z.time * 2.5) : 1;
    if (!alpha) return;
    const W = 190 * (1 + (go ? q * 0.22 : early ? 0 : 0.22)), shake = go && !calm ? Math.sin(this.clock * (16 + q * 34)) * (0.008 + q * 0.034) : 0;
    const glow = early ? 0 : go ? q * 0.8 : 1;
    if (glow && extras) { c.globalAlpha = 0.85 * glow * alpha; c.drawImage(art.thing("glow").image, 580, 330 - W * 0.45 - 220, 440, 440); }
    c.globalAlpha = alpha;
    c.drawImage(art.thing("shadow").image, 800 - W * 0.42, 307, W * 0.84, 34);
    c.setTransform(S, 0, 0, S, 800 * S + ox, 330 * S + oy);
    c.rotate(shake);
    this.drawOpenBox(c, art.thing("present"), W, z.lid * 92, z.lid * 46, z.lid * 0.5);
    c.globalAlpha = 1;
  }

  private drawCheers(c: Ctx, art: Sprites, calm: boolean, scale: number) {
    const { mode, cheers, prize } = this.room.state;
    if (mode === "free" || !cheers || this.far || (prize && prize.step !== "win")) return;
    const b = calm ? 1 : 1 + Math.max(0, 0.12 - (this.clock - this.cheerAt)) * 1.1, H = 26, text = `${cheers} cheers`;
    c.save();
    c.translate(704, 432);
    c.scale(b / scale, b / scale);
    c.font = `600 15px ${FONT}`;
    c.textAlign = "left";
    c.textBaseline = "middle";
    const W = c.measureText(text).width + H * 1.75;
    c.fillStyle = "#2d2240";
    c.beginPath();
    c.roundRect(-W / 2, -H / 2, W, H, H / 2);
    c.fill();
    c.drawImage(art.thing("heart").image, -W / 2 + H * 0.28, -H * 0.36, H * 0.72, H * 0.72);
    c.fillStyle = "#fff";
    c.fillText(text, -W / 2 + H * 1.16, 1);
    c.restore();
  }

  private drawName(c: Ctx, art: Sprites, p: Person) {
    const { x, y } = this.smooth(p), mine = p === this.room.state.me, l = art.label(mine ? "me" : "name", p.name || "You", 2);
    c.drawImage(l.image, this.camera.toScreenX(x) - l.w / 2, this.camera.toScreenY(y) + 7, l.w, l.h);
  }
  private readonly near: Person[] = [];
  /** Names of the people who matter now: on stage, or the four next to you. */
  private drawNames(c: Ctx, art: Sprites, w: number, h: number) {
    const { me, people, mode, draw, prize } = this.room.state, { near } = this;
    near.length = 0;
    if (mode === "free" && !this.far) {
      for (const p of people) {
        const d = p === me ? Infinity : Math.hypot(p.x - me.x, p.y - me.y);
        if (d >= 150) continue;
        let i = near.length;
        while (i > 0 && Math.hypot(near[i - 1]!.x - me.x, near[i - 1]!.y - me.y) > d) i--;
        near.splice(i, 0, p);
        if (near.length > 4) near.length = 4;
      }
    } else if (draw) { near.push(draw.drawer); if (draw.owner) near.push(draw.owner); }
    else if (prize?.step === "win") near.push(prize.winner!);
    for (const p of near) {
      const { x, y } = this.smooth(p), sx = this.camera.toScreenX(x), sy = this.camera.toScreenY(y);
      if (p !== me && sx > -60 && sx < w + 60 && sy > -30 && sy < h) this.drawName(c, art, p);
    }
    this.drawName(c, art, me);
  }

  private drawWords(c: Ctx, art: Sprites, p: Person, size: number, scale: number, calm: boolean, w: number, h: number) {
    const b = this.bodies[p.id]!, x = this.camera.toScreenX(b.at.x), feet = this.camera.toScreenY(b.at.y);
    if (x < -10 || x > w + 10 || feet < 30 || feet > h + 60) return;
    const hop = b.hop > 0 ? Math.sin(b.hop * Math.PI) * (calm ? 30 : 120) : 0, y = feet - (tall(p.look) + hop) * size * scale - 6;
    const a = calm ? 1 : clamp(b.wordsAge * 7, 0, 1), e = a < 1 ? a * (1.6 - 0.6 * a) : 1, l = art.label(b.words === "!" ? "call" : "bubble", b.words!, 2);
    c.drawImage(l.image, clamp(x, 34, w - 34) - (l.w / 2) * e, Math.max(y, 40) - l.h * e, l.w * e, l.h * e);
  }
  private drawPlaces(c: Ctx, art: Sprites) {
    const { crowdAt, mode } = this.room.state;
    for (const place of places) {
      const [x, y] = placeLabel(place), n = place === "Stage" || mode !== "free" ? 0 : crowdAt[place], l = art.label("map", n ? `${place}  ${n}` : place, 2);
      c.drawImage(l.image, this.camera.toScreenX(x) - l.w / 2, this.camera.toScreenY(y) - 12, l.w, l.h);
    }
    this.drawName(c, art, this.room.state.me);
  }
  /** Shows the way to the nearest box when none is in view. */
  private drawSign(c: Ctx, art: Sprites, w: number, h: number) {
    const { mode, away, prize, photo, boxes } = this.room.state;
    if (this.far || prize || photo || this.friend || (mode === "draw" && !away)) return;
    const box = this.nearestBox();
    if (!box) return;
    for (const b of boxes) {
      const x = this.camera.toScreenX(b.x), y = this.camera.toScreenY(b.y - 30);
      if (x > 10 && x < w - 10 && y > 50 && y < h - 20) return;
    }
    const top = 96, low = h - 168, cx = w / 2, cy = (top + low) / 2, dx = this.camera.toScreenX(box.x) - cx, dy = this.camera.toScreenY(box.y - 30) - cy;
    const k = Math.min((w / 2 - 32) / Math.abs(dx || 1), (low - top) / 2 / Math.abs(dy || 1)), x = cx + dx * k, y = cy + dy * k, a = Math.atan2(dy, dx);
    c.fillStyle = "#fffdf8";
    c.beginPath();
    c.arc(x, y, 21, 0, TAU);
    c.fill();
    c.fillStyle = "#ff6900";
    c.beginPath();
    c.moveTo(x + Math.cos(a) * 31, y + Math.sin(a) * 31);
    c.lineTo(x + Math.cos(a - 0.31) * 23, y + Math.sin(a - 0.31) * 23);
    c.lineTo(x + Math.cos(a + 0.31) * 23, y + Math.sin(a + 0.31) * 23);
    c.fill();
    c.drawImage(art.thing(box.art).image, x - 15, y - 15, 30, 30);
  }
  /** A small arrow, so you can always find yourself. */
  private drawArrow(c: Ctx, size: number, scale: number, calm: boolean) {
    const { me, photo } = this.room.state;
    if (this.bodies[me.id]!.words || photo) return;
    const at = this.smooth(me), x = this.camera.toScreenX(at.x), y = this.camera.toScreenY(at.y) - (tall(me.look) + 6) * size * scale - 8 + (calm ? 0 : Math.sin(this.clock * 4) * 3);
    c.lineJoin = "round";
    c.fillStyle = c.strokeStyle = "#fff";
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(x - 8, y - 11);
    c.lineTo(x + 8, y - 11);
    c.lineTo(x, y);
    c.closePath();
    c.stroke();
    c.fillStyle = c.strokeStyle = "#ff6900";
    c.lineWidth = 4;
    c.stroke();
    c.fill();
  }

  /** Copies the square around the photo spot out of this very frame. */
  private takePhoto(S: number, ox: number, oy: number) {
    const friends = this.snap!, picture = document.createElement("canvas"), side = 356 * S;
    this.snap = null;
    picture.width = picture.height = 560;
    picture.getContext("2d")!.drawImage(this.canvas, 152 * S + ox, 158 * S + oy, side, side, 0, 0, 560, 560);
    const names = friends.map((p) => p.name);
    this.options.onSound?.("snap");
    this.options.onSay?.(`Photo taken with ${names.join(", ")}`);
    picture.toBlob((blob) => { if (blob) this.options.onPhoto?.({ url: URL.createObjectURL(blob), names }); });
  }

  /** Copies the picture of a friend into a small canvas, for lists and sheets. */
  drawFace(canvas: HTMLCanvasElement, who: Person) {
    const c = canvas.getContext("2d"), { width, height } = canvas;
    if (!c || !this.art) return;
    c.clearRect(0, 0, width, height);
    const k = Math.min(width / 420, height / 490);
    c.setTransform(k, 0, 0, k, width / 2, height / 2 + 219 * k);
    this.art.friends.draw(c, who.id, 420 * k);
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- for the debug menu ---------- */
  report() {
    const f = this.times.read(), w = this.work.read(), { state } = this.room, { w: sw, h: sh } = this.camera.screen;
    return { ...f, work95: w.p95, drawn: this.drawn, people: state.people.length, mode: state.mode, step: this.quality.step, quality: this.quality.mode, dpr: this.dpr, screen: `${sw} x ${sh}` };
  }
  clearTimes() { this.times.clear(); this.work.clear(); }
}

export const cheerUrl = (kind: Exclude<Cheer, "popper">) => svgUrl(cheerSvg(kind));
export const friendUrl = (look: Look) => svgUrl(friendSvg(look));

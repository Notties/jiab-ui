import {
  clamp, DANCE, keepOnIsland, keepOutside, mark, mySeat, placeAt, seat, wayTo, zoneOf, zones, type Point, type Zone,
} from "./island";
import { giftArt, lookOf, names, type Look } from "./look";
import {
  prizeNames, type Box, type Cheer, type Invite, type Mode, type Person, type RoomAction, type RoomEvent, type RoomSource, type RoomState, type Together,
} from "./room";

export const MAX_PEOPLE = 150;
/** Taps for each person: enough to feel like work, over in a few seconds. */
export const TAPS = 15;
/** After this long the bar fills by itself, so a prize never gets stuck. */
export const FILLS_AFTER = 12;
const SPEED = 175;
const SMALL_ROOM = 60;

export interface LocalRoomOptions {
  me: { name: string; look: Look };
  people?: number;
  /** 0 up to 1. Everything random in the room comes from here. */
  random?: () => number;
  /** Fewer and shorter movements. */
  calm?: () => boolean;
  tapsEach?: number;
}

/** Fair on every device, unlike Math.random. */
const fair = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

/** A room full of simulated friends. Nothing leaves this device. */
export class LocalRoom implements RoomSource {
  readonly state: RoomState;
  /** Friends stand still and leave everything to you. */
  paused = false;
  tapsEach: number;
  /** How big friends are drawn. Distances between them follow it. */
  size = 0.19;
  private readonly random: () => number;
  private readonly calm: () => boolean;
  private listener: ((event: RoomEvent) => void) | null = null;
  private jobs: { at: number; run: () => void }[] = [];
  private steer = { x: 0, y: 0 };
  private steered = false;
  private toStage = false;
  private invitesOn = true;
  private inviteIn = 6;
  private nextBox = 0;
  private boxId = 0;
  private nextParty = 4;
  private rollAt = 0;
  private wish: { kind: Together; who: Person; time: number } | null = null;
  private heldFriend: Person | null = null;
  private nextWinner: Person | null = null;
  private readonly way: Point = { x: 0, y: 0 };

  constructor({ me, people = 100, random = Math.random, calm = () => false, tapsEach = TAPS }: LocalRoomOptions) {
    this.random = random;
    this.calm = calm;
    this.tapsEach = tapsEach;
    const you = this.person(0, me.name, me.look, 800, 1990);
    this.state = {
      time: 0, mode: "free", people: [you], me: you, away: false, boxes: [], crowdAt: { "Dance floor": 0, "Big present": 0, "Photo spot": 0 },
      present: { open: 0, hold: 0, rest: 0, need: 8 }, cheers: 0, draw: null, prize: null, photo: null, invite: null, train: [],
    };
    this.setPeople(people);
  }

  listen(listener: (event: RoomEvent) => void) {
    this.listener = listener;
    return () => { if (this.listener === listener) this.listener = null; };
  }

  /* ---------- small helpers ---------- */
  private emit(event: RoomEvent) { this.listener?.(event); }
  private between(a: number, b: number) { return a + this.random() * (b - a); }
  private pick<T>(list: readonly T[]) { return list[Math.floor(this.random() * list.length)]!; }
  private shuffle<T>(list: T[]) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [list[i], list[j]] = [list[j]!, list[i]!];
    }
    return list;
  }
  private after(seconds: number, run: () => void) { this.jobs.push({ at: this.state.time + seconds, run }); }
  private say(who: Person, text: string, seconds = 2.2) { this.emit({ type: "say", who, text, seconds }); }
  private hop(who: Person) { this.emit({ type: "hop", who }); }
  private there(p: Person) { return Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) < 5; }
  private gap(a: Point, b: Point) { return Math.hypot(a.x - b.x, a.y - b.y); }
  /** Friends sorted by how near they are to you. */
  private nearest(keep: (p: Person) => boolean) {
    const { me, people } = this.state;
    return people.filter((p) => p !== me && keep(p)).sort((a, b) => this.gap(a, me) - this.gap(b, me));
  }
  private stop(p: Person) { p.tx = p.x; p.ty = p.y; }
  private walk(p: Person, to: Point) { p.tx = to.x; p.ty = to.y; }
  private hurry(p: Person, seconds: number, least = 0) { p.rush = Math.max(least, Math.hypot(p.x - p.tx, p.y - p.ty) / seconds); }
  private free(p: Person) { p.held = false; }

  private person(id: number, name: string, look: Look, x: number, y: number): Person {
    return {
      id, name, look, x, y, px: x, py: y, tx: x, ty: y, dir: this.random() < 0.5 ? 1 : -1, walking: false, wait: this.between(0.3, 5), rush: 0,
      onStage: false, seat: { x, y }, brings: null, got: null, cake: 0, held: false, follows: null, zone: null, hunts: null, keen: false, score: 0,
      taps: 0, tapSpeed: 0, tapAfter: 0, tapsAlong: false, danceFor: 0, dancing: false, stuck: 0,
    };
  }

  /* ---------- who is here ---------- */
  setPeople(count: number) {
    const s = this.state, n = Math.round(clamp(count, 1, MAX_PEOPLE)), prize = s.prize?.index;
    this.quiet();
    const people = [s.me];
    s.me.hunts = null;
    s.people = people;
    s.present = { open: 0, hold: 0, rest: 0, need: n >= SMALL_ROOM ? 8 : 5 };
    for (let i = 1; i < n; i++) {
      const p = this.person(i, names[(i - 1) % names.length]!, lookOf(i - 1), 0, 0);
      p.keen = (i - 1) % 7 === 3;
      this.countZones();
      const to = this.idea(p);
      p.x = p.px = p.tx = to.x;
      p.y = p.py = p.ty = to.y;
      people.push(p);
    }
    this.countZones();
    this.setMode(s.mode, prize);
  }

  setTapsEach(taps: number) {
    this.tapsEach = taps;
    if (this.state.prize) this.setMode("prize", this.state.prize.index);
  }

  resetScores() { for (const p of this.state.people) p.score = 0; }

  setMe(name: string, look: Look) { this.state.me.name = name; this.state.me.look = look; }

  /** Walk in from the beach. */
  arrive() {
    const { me } = this.state;
    me.x = me.px = 800; me.y = me.py = 1990;
    this.goTo(800, 1700);
    this.hop(me);
    this.after(0.7, () => this.say(me, "Hi!"));
  }

  /** Ends everything two people were in the middle of. */
  private quiet() {
    const s = this.state;
    this.jobs = [];
    this.wish = null;
    this.heldFriend = null;
    this.endInvite(false, true);
    for (const p of s.people) { p.held = false; p.follows = null; }
    s.train = [];
    s.photo = null;
    s.boxes = [];
    this.nextBox = 0;
    this.toStage = false;
    this.steer.x = this.steer.y = 0;
  }

  private setMode(mode: Mode, prize = 0) {
    const s = this.state;
    this.quiet();
    s.mode = mode;
    s.draw = null;
    s.prize = null;
    s.cheers = 0;
    s.away = false;
    if (mode !== "free") for (const z of zones) s.crowdAt[z] = 0;
    for (const p of s.people) {
      p.onStage = false; p.brings = p.got = null; p.cake = 0; p.zone = null; p.dancing = false; p.danceFor = 0; p.hunts = null; p.rush = 0; p.stuck = 0;
    }
    if (mode === "free") for (const p of s.people) { p.wait = this.between(0.2, 4); this.stop(p); }
    else this.takeSeats();
    if (mode === "draw") this.startDraw();
    if (mode === "prize") {
      s.prize = { index: prize % prizeNames.length, step: "ready", time: 0, power: 0, goal: this.tapsEach * s.people.length, count: 0, lid: 0, rolling: null, winner: null, took: 0 };
      for (const p of s.people) {
        p.taps = 0; p.tapSpeed = this.between(3, 5.6); p.tapAfter = this.between(0.15, 1.5); p.tapsAlong = this.random() < 0.75;
      }
    }
    this.emit({ type: "reset" });
  }

  private takeSeats() {
    const { people, me } = this.state, n = people.length;
    people.forEach((p, i) => {
      p.seat = p === me ? mySeat(n) : seat(i === 1 ? 0 : i, n);
      keepOutside(p.seat);
      this.walk(p, p.seat);
      this.hurry(p, 2.6);
    });
  }

  /* ---------- free time ---------- */
  private spotIn(zone: Zone): Point {
    if (zone === "Dance floor") return { x: DANCE.x + this.between(-0.93, 0.93) * DANCE.a, y: DANCE.y + this.between(-0.8, 0.9) * DANCE.b };
    if (zone === "Photo spot") return { x: 330 + this.between(-160, 160), y: 486 + this.between(-40, 48) };
    const a = this.between(0.02, 0.98) * Math.PI;
    return { x: 1270 + Math.cos(a) * 206, y: 455 + Math.sin(a) * 106 };
  }

  /** Where a friend wants to go next: sometimes a spot, mostly open grass with room around it. */
  private idea(p: Person): Point {
    const s = this.state, at = s.crowdAt, n = s.people.length;
    let r = this.random() * 100, zone: Zone | null = null;
    for (const [z, weight] of [
      ["Dance floor", at["Dance floor"] < n * 0.18 ? 14 : 0],
      ["Big present", at["Big present"] < s.present.need - 3 && s.present.rest <= 0 && !s.present.open ? 6 : 0],
      ["Photo spot", at["Photo spot"] < 4 ? 4 : 0],
    ] as const) {
      r -= weight;
      if (r < 0) { zone = z; break; }
    }
    const stage = !zone && r < 8;
    let best: Point = { x: 800, y: 1720 }, most = -1;
    for (let i = 0; i < 14; i++) {
      const q = zone ? this.spotIn(zone)
        : stage ? { x: 800 + this.between(-300, 300), y: 590 + this.between(-40, 170) }
        : { x: this.between(100, 1500), y: this.between(420, 2030) };
      keepOnIsland(q);
      keepOutside(q);
      let room = !zone && zoneOf(q) ? 1 : 1e9;
      for (const o of s.people) if (o !== p) room = Math.min(room, Math.hypot(o.tx - q.x, (o.ty - q.y) * 1.5));
      if (room > most) { most = room; best = q; }
    }
    return best;
  }

  private countZones() {
    const at = this.state.crowdAt;
    for (const z of zones) at[z] = 0;
    for (const p of this.state.people) {
      p.zone = zoneOf(p);
      if (p.zone) at[p.zone]++;
    }
  }

  private think(p: Person, dt: number) {
    p.wait -= dt;
    if (p.wait >= 0 || !this.there(p)) return;
    const r = this.random();
    if (r < 0.62) this.walk(p, this.idea(p));
    else if (r < 0.72) this.say(p, this.pick(["Hi!", "♥", "Ha ha", "Yum!", "Wow"]), 2);
    else if (r < 0.82) this.hop(p);
    else p.dir = p.dir === 1 ? -1 : 1;
    p.wait = this.between(1.5, 6) * 1.7;
  }

  /* ---------- walking ---------- */
  private move(p: Person, dt: number) {
    const s = this.state, mine = p === s.me;
    const stays = !mine && this.paused && !p.follows && !p.held && s.mode === "free";
    if (p.onStage) { this.way.x = p.tx; this.way.y = p.ty; } else wayTo(p, p.tx, p.ty, this.way);
    const dx = this.way.x - p.x, dy = this.way.y - p.y, far = Math.hypot(dx, dy);
    p.walking = far > 1.5 && !stays;
    if (!p.walking) { p.rush = 0; return; }
    const speed = Math.max(SPEED * (mine ? 1.25 : s.mode === "free" ? 0.72 : 1.55) * (p.onStage ? 1.1 : 1), p.rush);
    const part = Math.min(1, (speed * dt) / far), ox = p.x, oy = p.y;
    p.x += dx * part;
    p.y += dy * part;
    if (Math.abs(dx) > 3) p.dir = dx > 0 ? 1 : -1;
    if (p.onStage) return;
    keepOutside(p);
    if (Math.hypot(p.x - ox, p.y - oy) >= Math.min(speed * dt, far) * 0.15) { p.stuck = 0; return; }
    p.stuck += dt;
    if (p.stuck < 0.5) return;
    p.stuck = 0;
    this.stop(p);
    if (s.mode !== "free" && !mine) { this.walk(p, p.seat); p.x += this.between(-6, 6); }
  }

  private steerMe() {
    const { me } = this.state, { x, y } = this.steer, len = Math.hypot(x, y);
    if (len > 0.12) {
      if (me.onStage) { this.steered = true; return; }
      this.state.away = true;
      me.rush = 0;
      const f = Math.min(1, len) / len, p = { x: me.x + x * f * 46, y: me.y + y * f * 46 };
      keepOnIsland(p);
      this.walk(me, p);
      this.steered = true;
    } else if (this.steered) {
      this.steered = false;
      if (!me.onStage) this.stop(me);
    }
  }

  /** Standing friends keep an arm's length apart. A grid finds who is near, so nobody checks everybody. */
  private readonly cells = new Map<number, Person[]>();
  private spread(dt: number) {
    const g = this.size / 0.19, w = 64 * g, h = 40 * g, { people, me } = this.state;
    for (const list of this.cells.values()) list.length = 0;
    for (const a of people) {
      if (a.walking || a.onStage) continue;
      const cx = Math.floor(a.x / w), cy = Math.floor(a.y / h);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const near = this.cells.get((cy + j) * 1000 + cx + i);
          if (near) for (const b of near) this.part(b, a, w, h, dt, me);
        }
      const key = cy * 1000 + cx, cell = this.cells.get(key);
      if (cell) cell.push(a); else this.cells.set(key, [a]);
    }
  }
  private part(a: Person, b: Person, w: number, h: number, dt: number, me: Person) {
    const dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx / w, dy / h);
    if (q >= 1) return;
    const moveA = a !== me && !a.held && !a.follows, moveB = b !== me && !b.held && !b.follows;
    if (!moveA && !moveB) return;
    const v = ((1 - q) * 90 + 4) * dt * (moveA && moveB ? 0.5 : 1), l = Math.hypot(dx, dy);
    const ux = l < 2 ? (a.id % 2 ? 1 : -1) : dx / l, uy = l < 2 ? 0.3 : dy / l;
    if (moveA) this.nudge(a, -ux * v, -uy * v);
    if (moveB) this.nudge(b, ux * v, uy * v);
  }
  private nudge(p: Person, dx: number, dy: number) {
    p.x += dx; p.y += dy;
    keepOnIsland(p);
    keepOutside(p);
    this.stop(p);
  }

  /* ---------- the clock ---------- */
  tick(dt: number) {
    const s = this.state, { me } = s, free = s.mode === "free";
    s.time += dt;
    for (const p of s.people) { p.px = p.x; p.py = p.y; }
    if (this.jobs.length) {
      const due = this.jobs.filter((j) => j.at <= s.time);
      if (due.length) {
        this.jobs = this.jobs.filter((j) => j.at > s.time);
        for (const j of due) j.run();
      }
    }
    if (!s.photo) this.pullTrain();
    if (!s.prize) this.steerMe();
    if (s.draw) this.runDraw(dt);
    for (const p of s.people) {
      if (free && p !== me && !this.paused && !p.held && !p.follows) this.think(p, dt);
      this.move(p, dt);
      if (p.danceFor > 0) p.danceFor -= dt;
      if (p.cake > 0) p.cake -= dt;
      p.dancing = p.danceFor > 0 || (free && !p.walking && p.zone === "Dance floor");
    }
    if (s.prize) this.runPrize(dt);
    if (!free) this.crowdCheers(dt);
    if (!s.photo && !s.prize) this.hunt(dt);
    if (free) {
      if (!this.paused && !s.photo) this.spread(dt);
      this.countZones();
      this.runDanceFloor(dt);
      this.runPresent(dt);
    }
    if (this.wish) {
      this.wish.time += dt;
      const { kind, who, time } = this.wish;
      if (this.gap(me, who) < 420 * this.size || time > 9) { this.wish = null; this.doTogether(kind, who); }
    }
    if (free) this.runInvites(dt);
    if (s.photo) this.runPhoto(dt);
  }

  /* ---------- what you do ---------- */
  send(a: RoomAction) {
    const s = this.state, { me } = s;
    switch (a.type) {
      case "steer": this.steer.x = a.x; this.steer.y = a.y; break;
      case "go": this.goTo(a.x, a.y, a.hurry); break;
      case "greet": case "jump": this.greet(a.type === "greet" ? a.text : null); break;
      case "hold": {
        if (this.heldFriend && this.heldFriend !== a.who && this.wish?.who !== this.heldFriend) { this.free(this.heldFriend); this.heldFriend.wait = this.between(1, 3); }
        this.heldFriend = a.who;
        if (a.who) {
          this.endInvite(false);
          a.who.held = true;
          if (!a.who.follows) {
            this.stop(a.who);
            const reach = 300 * this.size;
            if (this.gap(me, a.who) > reach * 1.15) this.goTo(a.who.x + (me.x < a.who.x ? -1 : 1) * reach, a.who.y + 3);
          }
        }
        break;
      }
      case "together": a.who.held = true; this.wish = { kind: a.kind, who: a.who, time: 0 }; break;
      case "answer": {
        const invite = s.invite;
        this.endInvite(a.yes);
        if (invite && a.yes) { invite.from.held = true; this.wish = { kind: invite.kind, who: invite.from, time: 0 }; }
        break;
      }
      case "invites": this.invitesOn = a.on; if (!a.on) this.endInvite(false); break;
      case "call-friends": this.callFriends(); break;
      case "take-photo": if (s.mode === "free" && !s.photo) this.startPhoto(); break;
      case "cheer": this.cheer(me, a.kind); break;
      case "tap": this.tap(me); break;
      case "seat": {
        if (s.mode === "free") break;
        me.onStage = false;
        this.walk(me, me.seat);
        this.hurry(me, 1.8, 260);
        s.away = false;
        break;
      }
      case "to-stage": this.meToStage(); break;
      case "draw-number": if (s.draw?.step === "ask" && s.draw.drawer === me) this.drawNumber(); break;
      case "next-draw": this.nextDraw(); break;
      case "start-prize": if (s.prize?.step === "ready") { s.prize.step = "count"; s.prize.time = 0; s.prize.count = 0; } break;
      case "mode": this.setMode(a.mode, a.prize); break;
    }
  }

  private goTo(x: number, y: number, hurry = false) {
    const s = this.state, { me } = s;
    if (s.prize || s.photo || me.onStage) return;
    const p = { x, y };
    keepOnIsland(p);
    keepOutside(p);
    s.away = true;
    me.rush = 0;
    this.walk(me, p);
    if (hurry) this.hurry(me, 1.8, 300);
  }

  private greet(text: "Hi!" | "♥" | "Ha ha" | null) {
    const { me } = this.state;
    if (text) this.say(me, text);
    this.hop(me);
    this.nearest((p) => !p.onStage && this.gap(p, me) < 190).slice(0, 3).forEach((p, i) =>
      this.after(0.42 + i * 0.23, () => {
        p.dir = me.x > p.x ? 1 : -1;
        if (text) this.say(p, text === "Hi!" ? this.pick(["Hi!", "Hey!"]) : text);
        else this.hop(p);
      }),
    );
  }

  /* ---------- two people ---------- */
  private doTogether(kind: Together, p: Person) {
    const s = this.state, { me } = s;
    if (Math.abs(p.x - me.x) > 4) { me.dir = p.x > me.x ? 1 : -1; p.dir = me.dir === 1 ? -1 : 1; }
    const letGo = (seconds: number) => this.after(seconds, () => { if (this.heldFriend !== p) { this.free(p); p.wait = 2; } });
    if (kind === "walk") {
      if (this.heldFriend === p) this.heldFriend = null;
      this.free(p);
      if (p.follows) { this.sayBye(p); return; }
      p.follows = s.train.at(-1) ?? me;
      s.train.push(p);
      this.say(p, "Let's go!");
      this.hop(p);
      this.emit({ type: "together", kind, who: p });
      return;
    }
    this.emit({ type: "together", kind, who: p });
    switch (kind) {
      case "wave":
        this.say(me, "Hi!"); this.hop(me);
        this.after(0.52, () => { this.say(p, this.pick(["Hi!", "Hey!"])); this.hop(p); });
        break;
      case "five":
        this.say(me, "High five!", 1);
        this.after(0.7, () => { this.say(p, "Yeah!", 1.2); this.hop(me); this.hop(p); });
        break;
      case "heart": this.after(0.8, () => { this.say(p, "♥"); this.hop(p); }); break;
      case "cake": this.after(0.8, () => { p.cake = 5; this.say(p, "Yum!"); this.hop(p); }); break;
      case "dance":
        me.danceFor = p.danceFor = 6;
        this.say(me, "La la!", 3);
        this.after(0.4, () => this.say(p, "La la!", 3));
        break;
    }
    letGo(kind === "dance" ? 6.2 : 1.7);
  }

  private sayBye(p: Person) {
    const { train } = this.state, i = train.indexOf(p), next = train[i + 1];
    if (next) next.follows = p.follows;
    train.splice(i, 1);
    p.follows = null;
    p.wait = 2;
    this.stop(p);
    this.say(p, "Bye!");
    this.emit({ type: "bye", who: p });
  }

  private pullTrain() {
    for (const f of this.state.train) {
      const l = f.follows!, reach = 275 * this.size, d = this.gap(l, f);
      if (d <= reach) continue;
      f.tx = l.x - ((l.x - f.x) / d) * reach * 0.92;
      f.ty = l.y - ((l.y - f.y) / d) * reach * 0.92;
      f.rush = SPEED * 1.32;
    }
  }

  private runInvites(dt: number) {
    const s = this.state, { me } = s, invite = s.invite;
    if (!invite) {
      if (!this.invitesOn || this.paused || this.heldFriend || this.wish || s.photo || me.zone) return;
      this.inviteIn -= dt;
      if (this.inviteIn < 0) this.askMe();
      return;
    }
    // the photo spot and the big present have a card of their own, which an invite would cover
    if (me.zone && (!invite.asked || me.zone !== "Dance floor")) { this.endInvite(false); return; }
    const p = invite.from, d = this.gap(p, me);
    invite.time += dt;
    if (invite.asked) { if (invite.time > 10 || d > 330) this.endInvite(false); return; }
    const reach = 290 * this.size;
    p.tx = me.x + (p.x < me.x ? -1 : 1) * reach;
    p.ty = me.y + 4;
    p.rush = SPEED * 1.2;
    if (d < 360 * this.size && invite.time > 0.4) {
      invite.asked = true;
      invite.time = 0;
      this.stop(p);
      this.emit({ type: "invite" });
    } else if (invite.time > 6) this.endInvite(false);
  }
  private askMe() {
    const from = this.pick(this.nearest((p) => !p.follows && !p.held && !p.hunts).slice(0, 3));
    if (!from) { this.inviteIn = 10; return; }
    from.held = true;
    this.state.invite = { from, kind: this.pick<Invite>(["five", "dance", "five", "walk"]), asked: false, time: 0 };
  }
  private endInvite(yes: boolean, silent = false) {
    const invite = this.state?.invite;
    if (!invite) return;
    this.state.invite = null;
    this.inviteIn = this.between(16, 24);
    if (yes) return;
    this.free(invite.from);
    this.stop(invite.from);
    invite.from.wait = 0.5;
    if (invite.asked && !silent) this.say(invite.from, "Later!", 1.4);
  }

  /* ---------- the three spots ---------- */
  private runDanceFloor(dt: number) {
    if (this.paused || this.state.crowdAt["Dance floor"] < 12) return;
    this.nextParty -= dt;
    if (this.nextParty > 0) return;
    this.nextParty = 5;
    this.emit({ type: "party" });
  }

  private runPresent(dt: number) {
    const { present, people, me, crowdAt } = this.state;
    present.rest -= dt;
    if (present.open > 0) {
      present.open = Math.max(0, present.open - dt);
      if (present.open > 0) return;
      present.rest = 9;
      for (const p of people) if (p !== me && p.zone === "Big present" && !p.follows) p.wait = this.between(0, 2);
    } else if (crowdAt["Big present"] < Math.min(present.need, people.length) || (me.zone !== "Big present" && zoneOf({ x: me.tx, y: me.ty }) === "Big present")) present.hold = 0; // it waits when you are on your way
    else {
      present.hold += dt;
      if (present.hold < 0.9) return;
      present.hold = 0;
      present.open = 5;
      people.filter((p) => p.zone === "Big present").forEach((p, i) =>
        this.after(i * 0.06, () => {
          p.cake = 6;
          this.hop(p);
          if (p === me) this.say(p, "Yay!", 2);
          else if (i % 2 === 0) this.say(p, this.pick(["Yay!", "Wow", "♥"]), 2);
        }),
      );
      this.emit({ type: "present" });
    }
  }

  private callFriends(mine = true) {
    const { present, me } = this.state;
    present.rest = 0;
    if (mine) this.say(me, "Over here!", 2);
    const { people } = this.state, [x, y] = placeAt("Big present");
    // friends stay until you are there too, however far you have to walk. Opening it lets them go again
    const stay = Math.hypot(me.x - x, me.y - y) / SPEED + 9;
    const here = people.filter((p) => p !== me && !p.held && !p.follows && !p.hunts && p.zone === "Big present");
    for (const p of here) { this.stop(p); p.wait = stay + this.between(0, 4); }
    const come = this.nearest((p) => !p.held && !p.follows && p.zone !== "Big present" && !p.hunts).slice(0, Math.max(2, present.need - here.length + 1));
    come.forEach((p, i) => {
      const a = Math.PI * (0.04 + (0.92 * (i + 0.5)) / come.length);
      this.walk(p, { x: 1270 + Math.cos(a) * 204, y: 455 + Math.sin(a) * 104 });
      this.hurry(p, 2.6, 200);
      p.wait = stay + this.between(0, 4);
      if (i < 3) this.after(0.2 + i * 0.2, () => this.say(p, "Coming!", 1.4));
    });
  }

  private startPhoto() {
    const s = this.state, { me } = s;
    this.endInvite(false);
    if (this.heldFriend) this.send({ type: "hold", who: null });
    const friends = [...s.train, ...this.nearest((p) => !p.follows && !p.held)].slice(0, 6), g = 330 * this.size;
    const stand = [[0, 1.1], [-1.05, 0.75], [1.05, 0.75], [-0.52, 0], [0.52, 0], [-1.6, 0.1], [1.6, 0.1]] as const;
    [me, ...friends].forEach((p, i) => {
      const [x, y] = stand[i]!;
      p.held = true;
      p.hunts = null;
      this.walk(p, { x: 330 + x * g * 0.86, y: 454 + y * 34 });
      this.hurry(p, 1.3, 150);
      p.cake = 0;
    });
    for (const p of s.people) {
      if (p === me || friends.includes(p) || Math.abs(p.tx - 330) >= 230 || p.ty >= 640) continue;
      const q = { x: 330 + (p.x < 330 ? -1 : 1) * this.between(250, 330), y: this.between(560, 740) };
      keepOnIsland(q);
      this.walk(p, q);
      p.rush = 230;
      p.wait = this.between(6, 9);
    }
    s.photo = { time: 0, friends, count: 0 };
  }
  private runPhoto(dt: number) {
    const s = this.state, photo = s.photo!;
    photo.time += dt;
    const count = photo.time < 1.7 ? 0 : Math.min(4, 1 + Math.floor((photo.time - 1.7) / 0.75));
    if (count === photo.count) return;
    photo.count = count;
    if (count < 4) { this.emit({ type: "photo-count", left: 4 - count }); return; }
    for (const p of [s.me, ...photo.friends]) {
      p.dir = p.x > 330 ? -1 : 1;
      this.free(p);
      p.wait = this.between(1, 4);
    }
    this.emit({ type: "photo", friends: photo.friends });
    s.photo = null;
  }

  /* ---------- box hunt ---------- */
  dropBox(gold = this.random() < 0.16, near?: Point) {
    const s = this.state, watching = s.mode !== "free";
    if (s.prize) return;
    let best: Point | null = null, most = -1;
    for (let i = 0; i < 16; i++) {
      const q = near ? { x: near.x + this.between(-170, 170), y: near.y + this.between(-150, 150) } : { x: this.between(130, 1470), y: watching ? this.between(1330, 1980) : this.between(640, 1980) };
      keepOnIsland(q);
      keepOutside(q);
      if (!watching && (zoneOf(q) || (q.y < 720 && Math.abs(q.x - 800) < 330))) continue;
      let room = 400;
      for (const o of s.boxes) room = Math.min(room, this.gap(o, q) * 0.6);
      for (const p of s.people) room = Math.min(room, this.gap(p, q) * 1.6);
      if (room > most) { most = room; best = q; }
    }
    if (best) s.boxes.push({ id: ++this.boxId, art: gold ? "giftb" : this.pick(giftArt), gold, age: 0, hunter: null, taken: false, ...best });
  }

  private hunt(dt: number) {
    const s = this.state, { me } = s, watching = s.mode === "draw";
    this.nextBox -= dt;
    if (s.boxes.length < (s.people.length >= SMALL_ROOM ? 6 : 4) && this.nextBox < 0) {
      this.dropBox();
      this.nextBox = s.boxes.length < 3 ? 0.2 : this.between(0.7, 2);
    }
    for (const b of s.boxes) {
      b.age += dt;
      // nobody runs at a new box for a moment, so everybody has a chance
      if (!this.paused && b.age > 2.6 && !b.hunter && this.random() < dt * 0.7) this.sendHunter(b, watching);
      if (b.age < 0.18) continue;
      for (const p of s.people) {
        if (p.onStage || Math.abs(p.x - b.x) > 40 || Math.abs(p.y - b.y) > 30 || (p !== me && p !== b.hunter && !p.keen)) continue;
        const points = b.gold ? 3 : 1;
        b.taken = true;
        p.score += points;
        this.emit({ type: "found", who: p, box: b, points });
        break;
      }
    }
    for (const p of s.people) {
      const b = p.hunts;
      if (b && (b.taken || this.there(p) || p.onStage)) {
        p.hunts = null;
        if (b.hunter === p) b.hunter = null;
        if (b.taken && !this.there(p) && !p.onStage) this.stop(p);
      } else if (watching && !b && p.keen && p !== me && !p.onStage && !this.paused && this.there(p) && this.gap(p, p.seat) > 30 && this.random() < dt * 0.12) this.walk(p, p.seat);
    }
    if (s.boxes.some((b) => b.taken)) s.boxes = s.boxes.filter((b) => !b.taken);
  }
  private sendHunter(b: Box, watching: boolean) {
    let best: Person | null = null, near = watching ? 1200 : 520;
    for (const p of this.state.people) {
      if (p === this.state.me || p.onStage || p.held || p.follows || p.hunts || (watching ? !p.keen : p.zone)) continue;
      const d = this.gap(p, b) * (p.keen ? 0.5 : 1.25);
      if (d < near) { near = d; best = p; }
    }
    if (!best) return;
    b.hunter = best;
    best.hunts = b;
    this.walk(best, { x: b.x, y: b.y + 2 });
    best.rush = watching ? 300 : 190;
    best.wait = this.between(1, 3);
  }

  /* ---------- cheering ---------- */
  private cheer(who: Person, kind: Cheer) {
    if (this.state.mode === "free") return;
    this.state.cheers++;
    this.emit({ type: "cheer", who, kind });
  }
  private crowdCheers(dt: number) {
    const { people, me, draw, prize } = this.state;
    if (this.paused || (prize && prize.step !== "win")) return;
    const hot = prize ? prize.time < 4 : !!draw && (draw.step === "yay" || draw.step === "give" || (draw.step === "next" && draw.time < 1.2));
    for (let q = people.length * (hot ? 0.24 : 0.012) * dt; q > 0; q--) {
      if (this.random() >= q) continue;
      const p = this.pick(people);
      if (p !== me && !p.onStage && !p.hunts) this.cheer(p, this.pick<Cheer>(hot ? ["heart", "clap", "clap", "popper", "heart"] : ["heart", "clap", "laugh"]));
    }
  }

  /* ---------- the chain draw ---------- */
  private startDraw() {
    const s = this.state, order = this.shuffle(s.people.filter((p) => p !== s.me));
    order.splice(Math.min(2, order.length), 0, s.me);
    s.draw = { order, numbers: this.shuffle(order.map((_, i) => String(i + 1).padStart(2, "0"))), round: 0, step: "come", time: 0, drawer: order[0]!, owner: null, flying: null };
    this.sendUp(order[0]!, 0);
  }
  private sendUp(p: Person, place: 0 | 1) { this.walk(p, mark(place)); p.onStage = true; this.hurry(p, 2.4); }
  private step(step: NonNullable<RoomState["draw"]>["step"]) { this.state.draw!.step = step; this.state.draw!.time = 0; }

  private meToStage() {
    const s = this.state, d = s.draw;
    if (d?.step !== "bring" || d.owner !== s.me) return;
    this.toStage = true;
    s.away = false;
    this.sendUp(s.me, 1);
  }
  private drawNumber() {
    const s = this.state, d = s.draw!, owner = d.order[(d.round + 1) % d.order.length]!;
    d.owner = owner;
    owner.brings = giftArt[(d.round * 5 + 1) % 6]!;
    this.toStage = false;
    s.cheers = 0;
    this.step("bring");
    this.say(owner, "!", owner === s.me ? 3 : 1.6);
    if (owner !== s.me) this.sendUp(owner, 1);
    this.emit({ type: "drawn" });
  }
  private nextDraw() {
    const d = this.state.draw;
    if (d?.step !== "next" || !d.owner) return;
    d.drawer = d.owner;
    d.owner = null;
    this.step("come");
  }
  private runDraw(dt: number) {
    const s = this.state, d = s.draw!, { me } = s, { drawer, owner } = d;
    d.time += dt;
    if (d.step === "come" && this.there(drawer) && d.time > 1) { drawer.dir = 1; this.step("ask"); }
    else if (d.step === "ask" && drawer !== me && d.time > 1.3) this.drawNumber();
    else if (d.step === "bring" && owner) {
      // walking up by yourself counts too
      if (owner === me && !this.toStage && this.gap(me, mark(1)) < 100) this.meToStage();
      if (!owner.onStage || !this.there(owner)) return;
      owner.dir = -1;
      drawer.dir = 1;
      d.flying = { art: owner.brings!, from: owner, to: drawer, t: 0 };
      owner.brings = null;
      this.step("give");
    } else if (d.step === "give" && d.flying && owner) {
      d.flying.t = Math.min(1, d.flying.t + dt / (this.calm() ? 0.05 : 0.7));
      if (d.flying.t < 1) return;
      drawer.got = d.flying.art;
      d.flying = null;
      this.say(drawer, drawer === me ? "♥" : "Thank you!", 2.4);
      this.hop(drawer);
      this.hop(owner);
      this.step("yay");
      this.emit({ type: "given", to: drawer });
    } else if (d.step === "yay" && d.time > 1.9 && owner) {
      if (drawer !== owner) { drawer.onStage = false; this.walk(drawer, drawer.seat); }
      d.round++;
      if (d.round < d.order.length) { this.walk(owner, mark(0)); this.step("next"); return; }
      this.step("end");
      owner.onStage = false;
      this.walk(owner, owner.seat);
      s.people.forEach((p, i) => this.after(i * 0.03, () => this.hop(p)));
    }
  }

  /* ---------- the big prize ---------- */
  private tap(p: Person) {
    const z = this.state.prize;
    if (z?.step !== "go" || p.taps >= this.tapsEach * 2) return;
    p.taps++;
    z.power = Math.min(z.goal, z.power + 1);
    this.emit({ type: "tap", who: p });
  }
  private runPrize(dt: number) {
    const s = this.state, z = s.prize!, { people } = s;
    z.time += dt;
    if (z.step === "count") {
      const count = Math.min(3, Math.floor(z.time / 0.75)) + 1;
      if (count === z.count) return;
      z.count = count;
      if (count > 3) { z.step = "go"; z.time = 0; }
      this.emit({ type: "count", left: 4 - count });
    } else if (z.step === "go") {
      if (!this.paused)
        for (const p of people) if (p !== s.me && p.tapsAlong && z.time > p.tapAfter && this.random() < p.tapSpeed * dt) this.tap(p);
      if (z.time > FILLS_AFTER) z.power = Math.min(z.goal, z.power + z.goal * dt * 0.45);
      if (z.power < z.goal) return;
      z.took = z.time;
      z.step = "open";
      z.time = 0;
      people.forEach((p, i) => this.after(i * 0.008, () => this.hop(p)));
      this.emit({ type: "opened" });
    } else if (z.step === "open") {
      z.lid = Math.min(1, z.lid + dt * (this.calm() ? 20 : 2.4));
      if (z.time < 1.1) return;
      z.step = "roll";
      z.time = 0;
      this.rollAt = 0;
      // everybody has the same chance: taps are not looked at
      z.winner = this.nextWinner ?? people[Math.floor((this.random === Math.random ? fair() : this.random()) * people.length)]!;
      this.nextWinner = null;
    } else if (z.step === "roll") {
      const length = this.calm() ? 0.8 : 3.4;
      if (z.time < length) {
        if (this.calm() || z.time < this.rollAt) return;
        this.rollAt = z.time + 0.055 + 0.34 * (z.time / length) ** 3;
        z.rolling = this.pick(people);
        this.emit({ type: "rolling" });
        return;
      }
      const w = z.winner!;
      z.step = "win";
      z.time = 0;
      z.rolling = null;
      s.cheers = 0;
      w.onStage = true;
      this.walk(w, { x: 800, y: 324 });
      this.hurry(w, 1.1);
      this.emit({ type: "won", who: w });
      this.after(1.1, () => this.say(w, w === s.me ? "♥" : "Wow", 2.4));
    }
  }

  /* ---------- for the debug menu ---------- */
  /** Brings the chain to a round where you draw, or where your number comes up. */
  cueMe(part: "draw" | "called") {
    const s = this.state;
    if (s.mode !== "draw" || (s.draw && s.draw.order.length < 2)) this.setMode("draw");
    const d = s.draw!;
    if (d.order.length < 2) return;
    for (const p of [d.drawer, d.owner]) if (p) { p.onStage = false; p.brings = null; this.walk(p, p.seat); }
    d.flying = null;
    d.owner = null;
    d.order = d.order.filter((p) => p !== s.me);
    const at = Math.min(d.round, d.order.length - 1) + (part === "called" ? 1 : 0);
    d.order.splice(at, 0, s.me);
    d.round = part === "called" ? at - 1 : at;
    d.drawer = d.order[d.round]!;
    this.sendUp(d.drawer, 0);
    this.step("come");
    this.emit({ type: "reset" });
  }
  gatherAtPresent() {
    if (this.state.mode !== "free") this.setMode("free");
    this.goTo(...placeAt("Big present") as [number, number]);
    this.callFriends(false);
  }
  everyoneCheers() {
    const { people, mode } = this.state;
    if (mode === "free") this.setMode("draw");
    for (const p of people) this.after(this.between(0, 2.5), () => this.cheer(p, this.pick<Cheer>(["heart", "clap", "popper", "laugh"])));
  }
  fillBar() {
    const z = this.state.prize;
    if (!z || z.step === "win" || z.step === "ready" || z.step === "count") {
      this.setMode("prize", z?.index);
      this.state.prize!.step = "go";
      this.emit({ type: "count", left: 0 });
    }
    if (this.state.prize!.step === "go") this.state.prize!.power = this.state.prize!.goal;
  }
  win(who: "me" | "other") {
    const { people, me } = this.state, others = people.filter((p) => p !== me);
    this.fillBar();
    this.nextWinner = who === "me" || !others.length ? me : this.pick(others);
    const z = this.state.prize!;
    if (z.step === "roll") z.winner = this.nextWinner;
  }
}


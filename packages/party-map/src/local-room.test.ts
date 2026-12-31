import { describe, expect, test } from "bun:test";
import { DANCE, seat, zoneOf } from "./island";
import { FILLS_AFTER, LocalRoom, MAX_PEOPLE, TAPS, type LocalRoomOptions } from "./local-room";
import { defaultLook, isLook, lookOf, names } from "./look";
import type { Mode, RoomEvent } from "./room";

/** The same "random" numbers every time. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}
function make(people = 100, more: Partial<LocalRoomOptions> = {}) {
  const room = new LocalRoom({ me: { name: "You", look: defaultLook }, people, random: seeded(7), ...more }), events: RoomEvent[] = [];
  room.listen((e) => events.push(e));
  const run = (seconds: number, stop: () => boolean = () => false) => {
    for (let t = 0; t < seconds; t += 1 / 30) { room.tick(1 / 30); if (stop()) return true; }
    return stop();
  };
  const mode = (m: Mode, prize?: number) => room.send({ type: "mode", mode: m, prize });
  return { room, state: room.state, events, run, mode };
}

describe("people", () => {
  test("from 1 to 150, and never more", () => {
    const { room, state } = make();
    expect(state.people).toHaveLength(100);
    for (const [ask, get] of [[1, 1], [150, 150], [400, MAX_PEOPLE], [0, 1]] as const) { room.setPeople(ask); expect(state.people).toHaveLength(get); }
  });
  test("nobody shares a name or an exact look with a neighbour in the list", () => {
    const { state } = make(150);
    expect(new Set(state.people.map((p) => p.name)).size).toBe(150);
    expect(new Set(names).size).toBe(names.length);
    for (let i = 0; i < 149; i++) { expect(isLook(lookOf(i))).toBe(true); expect(lookOf(i)).not.toEqual(lookOf(i + 1)); }
  });
  test("everybody stays on the island, and standing friends keep apart", () => {
    const { state, run } = make(150);
    run(60);
    let touching = 0;
    const still = state.people.filter((p) => !p.walking && !p.held);
    for (const p of state.people) { expect(p.x).toBeGreaterThan(60); expect(p.x).toBeLessThan(1540); expect(p.y).toBeGreaterThan(300); expect(p.y).toBeLessThan(2070); }
    for (const a of still) for (const b of still) if (a.id < b.id && Math.hypot((a.x - b.x) / 64, (a.y - b.y) / 40) < 0.6) touching++;
    expect(touching).toBeLessThan(5);
  });
});

describe("free time", () => {
  test("the big present opens for 8 friends, for 5 in a small room", () => {
    for (const [people, need] of [[100, 8], [59, 5]] as const) {
      const { room, state, events, run } = make(people);
      expect(state.present.need).toBe(need);
      room.gatherAtPresent();
      expect(run(20, () => events.some((e) => e.type === "present"))).toBe(true);
      expect(state.crowdAt["Big present"]).toBeGreaterThanOrEqual(need);
      run(1);
      expect(state.people.filter((p) => p.cake > 0).length).toBeGreaterThanOrEqual(need);
    }
  });
  test("a photo brings up to six friends together", () => {
    const { room, state, events, run } = make();
    room.send({ type: "go", x: 330, y: 480 });
    run(25, () => state.me.zone === "Photo spot");
    room.send({ type: "take-photo" });
    run(6);
    const photo = events.find((e) => e.type === "photo");
    expect(photo?.type === "photo" && photo.friends).toHaveLength(6);
    expect(state.people.some((p) => p.held)).toBe(false);
  });
  test("standing on the dance floor is dancing", () => {
    const { room, state, run } = make(1);
    room.send({ type: "go", x: DANCE.x, y: DANCE.y });
    run(12);
    expect(state.me.dancing).toBe(true);
  });
  test("a friend who walks with you follows, and says bye", () => {
    const { room, state, events, run } = make(30);
    const p = state.people[5]!;
    room.send({ type: "hold", who: p });
    room.send({ type: "together", kind: "walk", who: p });
    run(9.5);
    expect(p.follows).toBe(state.me);
    room.send({ type: "go", x: 800, y: 1700 });
    run(15);
    expect(Math.hypot(p.x - state.me.x, p.y - state.me.y)).toBeLessThan(90);
    room.send({ type: "together", kind: "walk", who: p });
    run(1);
    expect(events.some((e) => e.type === "bye")).toBe(true);
    expect(state.train).toHaveLength(0);
  });
  test("gathering at the big present always opens it, from anywhere", () => {
    for (const people of [30, 100, 150]) for (let seed = 1; seed <= 25; seed++) {
      const random = seeded(seed * 97), { room, state, run } = make(people, { random });
      run(1 + random() * 3);
      const { me } = state;
      me.x = me.tx = 250 + random() * 1100; me.y = me.ty = 640 + random() * 1300;
      run(0.1);
      run(20, () => !state.present.open);
      room.gatherAtPresent();
      expect(run(22, () => state.present.open > 0)).toBe(true);
      expect(me.zone).toBe("Big present");
    }
  });
  test("an invite never covers the photo button", () => {
    const { state, run } = make();
    expect(run(60, () => !!state.invite?.asked)).toBe(true);
    for (const p of [state.me, state.invite!.from]) { p.x = p.tx = 330; p.y = p.ty = 480; }
    run(0.2);
    expect(state.me.zone).toBe("Photo spot");
    expect(state.invite).toBeNull();
  });
  test("invites stop when you turn them off", () => {
    const { room, events, run } = make();
    room.send({ type: "invites", on: false });
    run(60);
    expect(events.some((e) => e.type === "invite")).toBe(false);
  });
});

describe("box hunt", () => {
  test("6 boxes at once, 4 in a small room, never on a spot", () => {
    for (const [people, most] of [[100, 6], [59, 4]] as const) {
      const { room, state, run } = make(people);
      room.paused = true;
      run(20);
      expect(state.boxes).toHaveLength(most);
      for (const b of state.boxes) expect(zoneOf(b)).toBeNull();
    }
  });
  test("about one in six is gold, worth 3", () => {
    const { state, run, room, events } = make(100);
    room.dropBox(true, state.me);
    const box = state.boxes.at(-1)!;
    box.x = state.me.x; box.y = state.me.y;
    run(0.5);
    expect(state.me.score).toBe(3);
    expect(events.some((e) => e.type === "found" && e.who === state.me && e.points === 3)).toBe(true);
    let gold = 0;
    for (let i = 0; i < 1200; i++) { state.boxes.length = 0; room.dropBox(); if (state.boxes[0]?.gold) gold++; }
    expect(gold / 1200).toBeGreaterThan(0.12);
    expect(gold / 1200).toBeLessThan(0.2);
  });
  test("nobody runs at a new box for 2.6 seconds", () => {
    const { state, run } = make(150);
    run(40, () => { for (const b of state.boxes) if (b.hunter) expect(b.age).toBeGreaterThan(2.6); return false; });
    expect(state.people.some((p) => p.score > 0)).toBe(true);
  });
  test("scores can start again", () => {
    const { room, state, run } = make();
    run(40);
    room.resetScores();
    expect(state.people.every((p) => p.score === 0)).toBe(true);
  });
});

describe("draw time", () => {
  test("everybody gives once and gets once, in one ring", () => {
    const { room, state, events, run, mode } = make(12);
    mode("draw");
    const order = [...state.draw!.order], gave: string[] = [], got: string[] = [];
    run(400, () => {
      const d = state.draw!;
      if (d.step === "ask" && d.drawer === state.me) room.send({ type: "draw-number" });
      if (d.step === "bring" && d.owner === state.me) room.send({ type: "to-stage" });
      if (d.step === "next") { gave.push(d.owner!.name); got.push(d.drawer.name); room.send({ type: "next-draw" }); }
      return d.step === "end";
    });
    expect(state.draw!.step).toBe("end");
    gave.push(state.draw!.owner!.name); got.push(state.draw!.drawer.name);
    const all = order.map((p) => p.name);
    expect(got).toEqual(all);
    expect(gave).toEqual([...all.slice(1), all[0]!]);
    expect(events.filter((e) => e.type === "given")).toHaveLength(12);
  });
  test("cheers count in front of the stage and start again for each gift", () => {
    const { room, state, run, mode } = make(30);
    mode("free");
    room.send({ type: "cheer", kind: "heart" });
    expect(state.cheers).toBe(0);
    mode("draw");
    room.send({ type: "cheer", kind: "heart" });
    expect(state.cheers).toBe(1);
    run(12, () => state.draw!.step === "ask");
    run(3, () => state.draw!.step === "bring");
    expect(state.cheers).toBe(0);
  });
  test("you can leave your seat, go back, and walk up when your number is called", () => {
    const { room, state, run, mode } = make(40);
    mode("draw");
    run(4);
    room.send({ type: "go", x: 800, y: 1500 });
    expect(state.away).toBe(true);
    run(6);
    expect(state.me.y).toBeGreaterThan(1300);
    room.send({ type: "seat" });
    expect(state.away).toBe(false);
    run(6);
    expect(Math.hypot(state.me.x - state.me.seat.x, state.me.y - state.me.seat.y)).toBeLessThan(10);
    room.cueMe("called");
    run(8, () => state.draw!.step === "bring");
    expect(state.draw!.owner).toBe(state.me);
    room.send({ type: "to-stage" });
    expect(run(8, () => state.draw!.step === "yay")).toBe(true);
    expect(state.draw!.drawer.got).not.toBeNull();
  });
  test("you can be put up to draw", () => {
    const { room, state, run } = make(150);
    room.cueMe("draw");
    expect(run(8, () => state.draw!.step === "ask")).toBe(true);
    expect(state.draw!.drawer).toBe(state.me);
    expect(new Set(state.draw!.order).size).toBe(150);
  });
  test("one person draws their own gift without a fuss", () => {
    const { room, state, run, mode } = make(1);
    mode("draw");
    run(8, () => state.draw!.step === "ask");
    room.send({ type: "draw-number" });
    room.send({ type: "to-stage" });
    expect(run(10, () => state.draw!.step === "end")).toBe(true);
  });
});

describe("seats", () => {
  test("the crowd stands in the middle, and nobody shares a seat", () => {
    for (const n of [31, 60, 100, 111, 150]) {
      const seats = Array.from({ length: n }, (_, i) => seat(i, n)), xs = seats.map((s) => s.x);
      expect(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - 800)).toBeLessThan(2);
      for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) expect(Math.hypot(seats[i]!.x - seats[j]!.x, seats[i]!.y - seats[j]!.y)).toBeGreaterThan(40);
    }
  });
  test("you are in the front row", () => {
    const { state, mode } = make(150);
    mode("draw");
    expect(state.people.some((p) => p !== state.me && p.seat.y < state.me.seat.y - 10 && Math.abs(p.seat.x - state.me.seat.x) < 60)).toBe(false);
  });
});

describe("big prize", () => {
  const play = (people: number, tapsEach = TAPS, seed = 7) => {
    const made = make(people, { tapsEach, random: seeded(seed) });
    made.mode("prize", 0);
    made.room.send({ type: "start-prize" });
    return made;
  };
  test("15 taps for each person in the room", () => {
    expect(play(100).state.prize!.goal).toBe(1500);
    expect(play(150).state.prize!.goal).toBe(2250);
    expect(play(100, 25).state.prize!.goal).toBe(2500);
    expect(play(30, 25).state.prize!.goal).toBe(750);
  });
  test("nobody counts for more than twice their share", () => {
    const { room, state, run } = play(100);
    room.paused = true;
    run(4, () => state.prize!.step === "go");
    for (let i = 0; i < 90; i++) room.send({ type: "tap" });
    expect(state.me.taps).toBe(30);
    expect(state.prize!.power).toBe(30);
  });
  test("taps before the start do nothing", () => {
    const { room, state } = play(100);
    room.send({ type: "tap" });
    expect(state.me.taps).toBe(0);
  });
  test("it always opens, even when nobody taps", () => {
    const { room, state, run } = play(150);
    room.paused = true;
    expect(run(FILLS_AFTER + 8, () => state.prize!.step === "open")).toBe(true);
    expect(run(8, () => state.prize!.step === "win")).toBe(true);
  });
  test("one winner on the stage, then the next prize", () => {
    const { state, run, mode } = play(100);
    expect(run(40, () => state.prize!.step === "win")).toBe(true);
    run(3);
    expect(state.people.filter((p) => p.onStage)).toEqual([state.prize!.winner!]);
    mode("prize", 1);
    expect(state.prize!.index).toBe(1);
    expect(state.people.some((p) => p.onStage)).toBe(false);
  });
  test("taps never change the chance to win", () => {
    let mine = 0;
    const rounds = 1500, random = seeded(3), { room, state } = make(10, { random });
    for (let i = 0; i < rounds; i++) {
      room.send({ type: "mode", mode: "prize" });
      const z = state.prize!;
      z.step = "open"; z.time = 1.2;
      state.me.taps = 30;
      room.tick(1 / 30);
      if (z.winner === state.me) mine++;
    }
    expect(mine / rounds).toBeGreaterThan(0.075);
    expect(mine / rounds).toBeLessThan(0.125);
  });
  test("the debug menu can choose, once", () => {
    const { room, state, run } = make(60);
    for (const who of ["me", "other"] as const) {
      room.win(who);
      run(12, () => state.prize!.step === "win");
      expect(state.prize!.winner === state.me).toBe(who === "me");
      run(1);
    }
  });
  test("leaving in the middle cleans everything up", () => {
    const { state, run, mode } = play(100);
    run(6);
    mode("free");
    run(3);
    expect(state.prize).toBeNull();
    expect(state.people.some((p) => p.onStage)).toBe(false);
  });
});

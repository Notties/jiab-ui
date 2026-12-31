import { describe, expect, test } from "bun:test";
import { crowdView, unitScale } from "./camera";
import { readHud, topScores } from "./hud";
import { mySeat, seat } from "./island";
import { LocalRoom } from "./local-room";
import { defaultLook } from "./look";
import { AutoQuality, FrameTimes, qualitySteps, Stepper } from "./pace";

describe("fixed steps", () => {
  test("the same time gives the same steps at any frame rate", () => {
    for (const fps of [30, 60, 144]) {
      const s = new Stepper();
      let n = 0;
      for (let i = 0; i < fps * 10; i++) s.run(1 / fps, () => n++);
      expect(Math.abs(n - 300)).toBeLessThanOrEqual(1);
    }
  });
  test("missed time is dropped, not replayed", () => {
    const s = new Stepper();
    let n = 0;
    s.run(60, () => n++);
    expect(n).toBeLessThanOrEqual(3);
    s.run(1 / 60, () => n++);
    expect(n).toBeLessThanOrEqual(4);
    expect(s.between).toBeLessThan(1);
  });
});

describe("quality", () => {
  const feed = (q: AutoQuality, ms: number, seconds: number) => { let changes = 0; for (let t = 0; t < seconds * 1000; t += ms) if (q.add(ms)) changes++; return changes; };
  test("goes down one step for every two slow seconds, and stops at the last", () => {
    const q = new AutoQuality();
    feed(q, 30, 2.1);
    expect(q.step).toBe(1);
    feed(q, 30, 20);
    expect(q.step).toBe(qualitySteps.length - 1);
  });
  test("comes back slowly, and does not flicker", () => {
    const q = new AutoQuality();
    feed(q, 30, 2.1);
    feed(q, 16, 8);
    expect(q.step).toBe(1);
    feed(q, 16, 6);
    expect(q.step).toBe(0);
    // high is too much for this device: each return waits longer
    let changes = 0;
    for (let t = 0; t < 120; t += 2) changes += feed(q, q.step === 0 ? 30 : 16, 2.05);
    expect(changes).toBeLessThan(8);
  });
  test("one slow frame changes nothing, and a fixed choice stays", () => {
    const q = new AutoQuality();
    q.add(300);
    feed(q, 16, 3);
    expect(q.step).toBe(0);
    q.set("low");
    feed(q, 16, 60);
    expect(q.step).toBe(qualitySteps.length - 1);
  });
  test("reads frame times", () => {
    const f = new FrameTimes();
    for (let i = 0; i < 99; i++) f.add(10);
    f.add(110);
    expect(f.read()).toEqual({ fps: expect.closeTo(90.9, 1), p95: 10, slowest: 110, frames: 100 });
  });
});

describe("the crowd on a phone", () => {
  test("everybody fits beside the edges and above the buttons", () => {
    for (const n of [31, 60, 100, 110, 111, 150])
      for (const screen of [{ w: 390, h: 844 }, { w: 390, h: 720 }, { w: 390, h: 664 }, { w: 430, h: 932 }, { w: 1360, h: 768 }]) {
        const seats = [mySeat(n), ...Array.from({ length: n - 1 }, (_, i) => seat(i === 0 ? 0 : i + 1, n))];
        const v = crowdView(seats, screen), scale = v.zoom * unitScale(screen);
        for (const s of seats) {
          const x = (s.x - v.x) * scale + screen.w / 2, y = (s.y - v.y) * scale + screen.h / 2;
          expect(x).toBeGreaterThan(4);
          expect(x).toBeLessThan(screen.w - 4);
          expect(y).toBeLessThan(screen.h - 68);
        }
      }
  });
});

describe("cards", () => {
  const room = new LocalRoom({ me: { name: "You", look: defaultLook }, people: 100 }), view = { far: false, friend: false, zone: null, zoneFor: 0, tapsEach: 15, photoCount: 0 };
  test("say what is going on and what you can do", () => {
    expect(readHud(room.state, view).card).toBeNull();
    expect(readHud(room.state, { ...view, zone: "Photo spot" }).card?.action?.label).toBe("Take a photo");
    room.send({ type: "mode", mode: "draw" });
    expect(readHud(room.state, view).card?.title).toEndWith("goes first");
    room.send({ type: "mode", mode: "prize", prize: 1 });
    const { card } = readHud(room.state, view);
    expect(card?.title).toBe("Big prize: iPad");
    expect(card?.text).toContain("same chance to win");
  });
  test("the score list shows five and you", () => {
    room.state.people.forEach((p, i) => { p.score = i; });
    const rows = topScores(room.state);
    expect(rows).toHaveLength(6);
    expect(rows[0]!.score).toBe(99);
    expect(rows[5]).toMatchObject({ me: true, place: 100, name: "You" });
  });
});

import { describe, expect, test } from "bun:test";
import { gifts } from "@/party/rules";
import { friends, guest, ME, moments, newNight, openAt, reduce, search, turn, turnOf, waitsForMe, type Night } from "./night";

const draw = (seed: number) => reduce(newNight(seed), { type: "to", place: "draw" });
const press = (night: Night) => reduce(night, { type: "go", from: night.beat, turn: turnOf(night) });

describe("one night", () => {
  test("everybody gives once and gets once, never their own gift", () => {
    for (let seed = 0; seed < 100; seed++) {
      let night = draw(seed);
      for (let i = 0; night.place === "draw"; i++) {
        expect(i).toBeLessThan(60);
        night = press(night);
      }
      const all = gifts(night.party);
      expect(new Set(all.map((g) => g.giver)).size).toBe(friends.length + 1);
      expect(new Set(all.map((g) => g.receiver)).size).toBe(friends.length + 1);
      expect(all.every((g) => g.giver !== g.receiver)).toBe(true);
    }
  });

  test("the popcorn only looks among people who still have a gift there, and it lands on the right one", () => {
    let night = draw(3);
    while (night.place === "draw") {
      const looking = search(night);
      if (looking) expect(looking.among).toContain(looking.found);
      if (looking && night.beat === "hop") expect(turn(press(night)).from?.id).toBe(looking.found);
      night = press(night);
    }
  });

  test("it waits for you three times, and only on your turn", () => {
    let [night, waits] = [draw(8), 0];
    while (night.place === "draw") {
      if (waitsForMe(night)) {
        waits++;
        expect(turn(night).to?.id).toBe(ME);
      }
      night = press(night);
    }
    expect(waits).toBe(3);
  });

  test("pressing twice is not two beats, and skipping ends with the same ring", () => {
    const night = draw(4);
    const once = press(night);
    expect(reduce(once, { type: "go", from: night.beat, turn: 0 })).toBe(once);
    let slow = night;
    while (slow.place === "draw") slow = press(slow);
    expect(reduce(night, { type: "skip" }).party).toEqual(slow.party);
  });

  test("every moment opens, with a name and a wish for everybody", () => {
    for (const { id } of moments) {
      const night = openAt(id);
      expect(night.place).toBe(id);
      for (const who of night.party.people) expect([guest(night, who).name, guest(night, who).box.wish].every(Boolean)).toBe(true);
    }
  });
});

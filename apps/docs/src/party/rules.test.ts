import { describe, expect, test } from "bun:test";
import { apply, candidates, createParty, decide, drawer, gifts, markAbsent, nextPrize, phase, players, seededRandom, skip, type Party } from "./rules";

const crowd = (count: number) => Array.from({ length: count }, (_, i) => `P${i + 1}`);
const SEEDS = 300;

/** Plays until `stop`, one event at a time, the way a server would. */
function play(party: Party, seed: number, stop: (party: Party) => boolean = () => false) {
  const random = seededRandom(seed);
  let now = party;
  while (!stop(now)) {
    const event = decide(now, random);
    if (!event) break;
    now = apply(now, event);
  }
  return now;
}

describe("the chain", () => {
  for (const count of [2, 3, 8, 60]) {
    test(`is one ring for ${count} people`, () => {
      const people = crowd(count);
      for (let seed = 0; seed < SEEDS; seed++) {
        const done = play(createParty(people), seed);
        const given = gifts(done);
        expect(done.closed).toBe(true);
        expect(given).toHaveLength(count);
        expect(new Set(given.map((g) => g.giver)).size).toBe(count);
        expect(new Set(given.map((g) => g.receiver)).size).toBe(count);
        expect(given.some((g) => g.giver === g.receiver)).toBe(false);
        // following the gifts from anybody passes everybody before it comes back
        const next = new Map(given.map((g) => [g.giver, g.receiver]));
        const seen = new Set<string>();
        for (let at = people[0]!; !seen.has(at); at = next.get(at)!) seen.add(at);
        expect(seen.size).toBe(count);
      }
    });
  }

  test("the one who draws gets the gift, and its owner draws next", () => {
    let party = apply(createParty(["A", "B", "C"]), { type: "first", person: "B" });
    expect(drawer(party)).toBe("B");
    party = apply(party, { type: "gift", giver: "A", receiver: "B" });
    expect(drawer(party)).toBe("A");
    expect(gifts(party)).toEqual([{ giver: "A", receiver: "B" }]);
  });

  test("the first gift is held back, and goes to the last drawer", () => {
    let party = apply(createParty(["A", "B", "C"]), { type: "first", person: "A" });
    expect(candidates(party)).toEqual(["B", "C"]);
    expect(() => apply(party, { type: "gift", giver: "A", receiver: "A" })).toThrow();
    party = apply(party, { type: "gift", giver: "B", receiver: "A" });
    expect(() => apply(party, { type: "gift", giver: "A", receiver: "B" })).toThrow();
    expect(() => apply(party, { type: "gift", giver: "C", receiver: "A" })).toThrow();
    party = apply(party, { type: "gift", giver: "C", receiver: "B" });
    expect(candidates(party)).toEqual(["A"]);
    party = apply(party, { type: "gift", giver: "A", receiver: "C" });
    expect(party.closed).toBe(true);
    expect(drawer(party)).toBeUndefined();
  });

  test("everybody goes first about as often", () => {
    const starts = new Map<string, number>();
    const random = seededRandom(7);
    for (let i = 0; i < 8000; i++) {
      const event = decide(createParty(crowd(8)), random);
      if (event?.type === "first") starts.set(event.person, (starts.get(event.person) ?? 0) + 1);
    }
    expect(starts.size).toBe(8);
    for (const times of starts.values()) expect(Math.abs(times - 1000)).toBeLessThan(150);
  });

  test("needs two people, each on the list once", () => {
    expect(decide(createParty(["A"]), seededRandom(1))).toBeNull();
    expect(() => createParty(["A", "A"])).toThrow();
  });
});

describe("somebody is not there", () => {
  test("skipped before the start: in nothing, and the ring still closes", () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const party = skip(skip(createParty(crowd(8), ["iPad", "iPhone"]), "P3"), "P5");
      expect(players(party)).toHaveLength(6);
      const done = play(party, seed);
      const ids = [...gifts(done).flatMap((g) => [g.giver, g.receiver]), ...done.winners.map((w) => w.winner)];
      expect(gifts(done)).toHaveLength(6);
      expect(ids).not.toContain("P3");
      expect(ids).not.toContain("P5");
    }
  });
  test("can be taken back in, but only before the start", () => {
    const party = skip(skip(createParty(["A", "B"]), "A"), "A", false);
    expect(players(party)).toEqual(["A", "B"]);
    expect(() => skip(apply(party, { type: "first", person: "A" }), "B")).toThrow();
  });
  test("gone during the chain: the gift goes round, but no big prize", () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const half = play(createParty(crowd(8), ["iPad", "iPhone"]), seed, (p) => p.chain.length === 4);
      const done = play(markAbsent(half, "P2"), seed);
      expect(gifts(done)).toHaveLength(8);
      expect(done.winners.map((w) => w.winner)).not.toContain("P2");
    }
  });
});

describe("big prizes", () => {
  test("come after the chain, in order, to different people", () => {
    for (let seed = 0; seed < SEEDS; seed++) {
      const party = createParty(crowd(8), ["iPad", "iPhone"]);
      const ring = play(party, seed, (p) => p.closed);
      expect(ring.winners).toHaveLength(0);
      expect(phase(ring)).toBe("prizes");
      expect(nextPrize(ring)).toBe("iPad");
      const done = play(party, seed);
      expect(done.winners.map((w) => w.prize)).toEqual(["iPad", "iPhone"]);
      expect(new Set(done.winners.map((w) => w.winner)).size).toBe(2);
      expect(phase(done)).toBe("done");
    }
  });
  test("a winner is not in the next roll", () => {
    const ring = play(createParty(["A", "B", "C"], ["iPad", "iPhone"]), 1, (p) => p.closed);
    const after = apply(ring, { type: "prize", prize: "iPad", winner: "B" });
    expect(candidates(after)).toEqual(["A", "C"]);
    expect(() => apply(after, { type: "prize", prize: "iPhone", winner: "B" })).toThrow();
  });
  test("cannot be rolled early or out of order", () => {
    const party = createParty(["A", "B"], ["iPad", "iPhone"]);
    expect(() => apply(party, { type: "prize", prize: "iPad", winner: "A" })).toThrow();
    expect(() => apply(play(party, 1, (p) => p.closed), { type: "prize", prize: "iPhone", winner: "A" })).toThrow();
  });
  test("stay with the host when nobody is left to win", () => {
    const done = play(createParty(["A", "B"], ["1", "2", "3"]), 4);
    expect(done.winners).toHaveLength(3);
    expect(done.winners[2]).toEqual({ prize: "3", winner: null });
    expect(() => apply(play(createParty(["A", "B"], ["1"]), 4, (p) => p.closed), { type: "prize", prize: "1", winner: null })).toThrow();
  });
});

test("the same seed gives the same party", () => {
  const party = createParty(crowd(8), ["iPad", "iPhone"]);
  expect(play(party, 42)).toEqual(play(party, 42));
});

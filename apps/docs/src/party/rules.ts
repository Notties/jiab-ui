/**
 * Rules of the party draw. No React in here, and no clock.
 *
 * `decide` picks what happens next and `apply` writes it down. In the real product the server
 * decides and sends the event, and every phone only applies and shows it.
 *
 * Staff gifts are one chain. A random person goes first and draws a gift number. Whoever brought
 * that gift comes up, gives it to the drawer, then draws next. The gift of the first person is held
 * back until it is the only one left, so the chain always closes into one ring: everybody gives
 * once, gets once, and nobody can draw their own gift.
 */

/** A number from 0 up to, but not including, 1. */
export type Random = () => number;

export interface Party {
  /** Ids of everybody on the list. */
  readonly people: readonly string[];
  /** Left out before the start: not in the chain, not in the big prizes. */
  readonly skipped: readonly string[];
  /** Went missing during the night. Their gift still goes round, but they cannot win a big prize. */
  readonly absent: readonly string[];
  /** Big prizes, in the order they are rolled. */
  readonly prizes: readonly string[];
  /** Everybody who has drawn or is about to, in order. */
  readonly chain: readonly string[];
  /** True once the gift of the first person went to the last one. */
  readonly closed: boolean;
  readonly winners: readonly PrizeWinner[];
}

export interface Gift {
  readonly giver: string;
  readonly receiver: string;
}
export interface PrizeWinner {
  readonly prize: string;
  /** null when nobody was left to win it. */
  readonly winner: string | null;
}

export type PartyEvent =
  | { readonly type: "first"; readonly person: string }
  | ({ readonly type: "gift" } & Gift)
  | ({ readonly type: "prize" } & PrizeWinner);

export type Phase = "ready" | "chain" | "prizes" | "done";

export const MIN_PEOPLE = 2;

export function createParty(people: readonly string[], prizes: readonly string[] = []): Party {
  if (new Set(people).size !== people.length) throw new Error("Somebody is on the list twice.");
  if (new Set(prizes).size !== prizes.length) throw new Error("A prize is on the list twice.");
  return { people, skipped: [], absent: [], prizes, chain: [], closed: false, winners: [] };
}

const toggle = (list: readonly string[], id: string, on: boolean) => {
  const others = list.filter((x) => x !== id);
  return on ? [...others, id] : others;
};
const known = (party: Party, person: string) => {
  if (!party.people.includes(person)) throw new Error(`${person} is not on the list.`);
};

/** Leaves somebody out, or takes them back in. Only before the first name is drawn. */
export function skip(party: Party, person: string, on = true): Party {
  known(party, person);
  if (party.chain.length) throw new Error("The draw has started, so the list is fixed.");
  return { ...party, skipped: toggle(party.skipped, person, on) };
}

/** Somebody is not in the room right now, or is back. The chain goes on without a gap. */
export function markAbsent(party: Party, person: string, on = true): Party {
  known(party, person);
  return { ...party, absent: toggle(party.absent, person, on) };
}

/** Everybody who takes part. */
export const players = (party: Party): readonly string[] => party.people.filter((id) => !party.skipped.includes(id));

/** The next big prize, or undefined when all are gone. */
export const nextPrize = (party: Party): string | undefined => party.prizes[party.winners.length];

/** Whose turn it is to draw. */
export const drawer = (party: Party): string | undefined => (party.closed ? undefined : party.chain.at(-1));

export function phase(party: Party): Phase {
  if (!party.chain.length) return "ready";
  if (!party.closed) return "chain";
  return nextPrize(party) === undefined ? "done" : "prizes";
}

/** Everybody who could come up next: to go first, as the owner of the drawn gift, or as a winner. */
export function candidates(party: Party): readonly string[] {
  const all = players(party);
  switch (phase(party)) {
    case "ready":
      return all.length >= MIN_PEOPLE ? all : [];
    case "chain": {
      const waiting = all.filter((id) => !party.chain.includes(id));
      return waiting.length ? waiting : party.chain.slice(0, 1);
    }
    case "prizes":
      return all.filter((id) => !party.absent.includes(id) && !party.winners.some((w) => w.winner === id));
    case "done":
      return [];
  }
}

/** Decides what happens next. Returns null when there is nothing left to draw. */
export function decide(party: Party, random: Random): PartyEvent | null {
  const ids = candidates(party);
  const id = ids[Math.min(ids.length - 1, Math.floor(random() * ids.length))];
  switch (phase(party)) {
    case "ready":
      return id === undefined ? null : { type: "first", person: id };
    case "chain":
      return { type: "gift", giver: id!, receiver: drawer(party)! };
    case "prizes":
      return { type: "prize", prize: nextPrize(party)!, winner: id ?? null };
    case "done":
      return null;
  }
}

/** Writes an event down. Throws when it breaks a rule, so a wrong event never shows on a phone. */
export function apply(party: Party, event: PartyEvent): Party {
  const now = phase(party);
  const ids = candidates(party);
  switch (event.type) {
    case "first":
      if (now !== "ready" || !ids.includes(event.person)) throw new Error(`${event.person} cannot go first.`);
      return { ...party, chain: [event.person] };
    case "gift":
      if (now !== "chain" || event.receiver !== drawer(party) || !ids.includes(event.giver)) throw new Error(`${event.receiver} cannot get the gift of ${event.giver} now.`);
      return event.giver === party.chain[0] ? { ...party, closed: true } : { ...party, chain: [...party.chain, event.giver] };
    case "prize":
      if (now !== "prizes" || event.prize !== nextPrize(party) || (event.winner === null ? ids.length > 0 : !ids.includes(event.winner))) throw new Error(`${event.winner} cannot win ${event.prize} now.`);
      return { ...party, winners: [...party.winners, { prize: event.prize, winner: event.winner }] };
  }
}

/** Who gave to whom so far, in the order it happened. */
export function gifts(party: Party): readonly Gift[] {
  const { chain, closed } = party;
  const given = chain.slice(1).map((giver, i) => ({ giver, receiver: chain[i]! }));
  return closed ? [...given, { giver: chain[0]!, receiver: chain.at(-1)! }] : given;
}

/** Fair numbers, from the browser or the server. */
export const fairRandom: Random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

/** The same numbers every time for the same seed. For tests and the demo, never for a real draw. */
export function seededRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

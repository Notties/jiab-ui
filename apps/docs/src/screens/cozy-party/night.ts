/** One evening of Cozy Party. No React and no clock in here: `go` moves the night one beat on. */
import type { GiftShape } from "@jiab-ui/react";
import type { WrapName } from "@jiab-ui/tokens";
import { apply, createParty, decide, drawer, gifts, seededRandom, type Party, type PartyEvent } from "@/party/rules";

export type Animal = "chick" | "otter" | "elephant" | "kitty" | "gecko" | "duck" | "buffalo";
export type Sticker = "heart" | "star" | "flower" | "paw" | "cloud" | "crown" | "mango" | "none";
export type Middle = "fire" | "corn";

export interface Box {
  shape: GiftShape;
  paper: WrapName;
  sticker: Sticker;
  wish: string;
}
export interface Guest {
  id: string;
  name: string;
  animal: Animal;
  color: string;
  box: Box;
}

export const ME = "me";
export const CODE = "CAMP24";
export const HOST = "Nak";

const box = (shape: GiftShape, paper: WrapName, sticker: Sticker, wish: string): Box => ({ shape, paper, sticker, wish });
/** In the order they arrive. */
export const friends: readonly Guest[] = [
  { id: "nak", name: HOST, animal: "otter", color: "#f9bd85", box: box("cube", "sky", "star", "May your coffee stay warm until the last sip.") },
  { id: "mali", name: "Mali", animal: "elephant", color: "#86c7ed", box: box("wide", "rose", "flower", "For the days when you need a small hug.") },
  { id: "boonma", name: "Boonma", animal: "buffalo", color: "#f9b1bb", box: box("tall", "mint", "none", "Rest more next year. You have earned it.") },
  { id: "fern", name: "Fern", animal: "gecko", color: "#f8d179", box: box("round", "sunny", "heart", "I hope it makes you laugh as much as I did.") },
  { id: "namfon", name: "น้ำฝน", animal: "duck", color: "#bdb1ee", box: box("cube", "grape", "cloud", "ขอให้ปีใหม่นี้มีแต่เรื่องดีๆ นะ") },
  { id: "ploy", name: "Ploy", animal: "kitty", color: "#86d2c1", box: box("wide", "orange", "paw", "Open it slowly. Then share the snacks.") },
  { id: "tawan", name: "Tawan", animal: "elephant", color: "#add68f", box: box("tall", "kraft", "mango", "May every bus come right on time.") },
];

export const ideas = ["May your phone never run out of battery.", "I hope this makes a grey day a little brighter.", "Good luck with everything you start next year.", "You make this place nicer. Thank you!"] as const;

export type Place = "home" | "room" | "invite" | "join" | "look" | "wait" | "wrap" | "draw" | "end";
/** first: the popcorn looks for somebody to begin. ready: somebody stands at the fire. hop: whose gift? found: the box is here. open: the wish is read. */
export type Beat = "first" | "ready" | "hop" | "found" | "open";

export interface Room {
  name: string;
  day: string | null;
  time: string | null;
  size: number;
  middle: Middle;
}
export interface Night {
  place: Place;
  /** You made the room yourself. */
  hosting: boolean;
  room: Room;
  me: { name: string; animal: Animal; color: string };
  /** Yours, once it is wrapped. */
  mine: Box | null;
  /** How many friends are here. */
  here: number;
  party: Party;
  beat: Beat;
  /** What the popcorn is about to find. */
  next: PartyEvent | null;
  seed: number;
}

export const firstBox: Box = box("cube", "rose", "heart", "");
/** With this one your turn comes second, so the demo does not make you wait. */
export const SEED = 12;

export const newNight = (seed = SEED): Night => ({
  place: "home",
  hosting: true,
  room: { name: "Our cozy party", day: null, time: "18:30", size: 20, middle: "fire" },
  me: { name: "", animal: "chick", color: "#f8d179" },
  mine: null,
  here: 1,
  party: createParty([ME, ...friends.map((f) => f.id)]),
  beat: "first",
  next: null,
  seed,
});

export const guest = (night: Night, id: string): Guest =>
  friends.find((f) => f.id === id) ?? { id: ME, ...night.me, name: night.me.name || "You", box: night.mine ?? { ...firstBox, wish: ideas[1] } };

const pick = (night: Night, party: Party) => decide(party, seededRandom(night.seed * 97 + party.chain.length));

export type Action =
  | { type: "to"; place: Place }
  | { type: "room"; room: Partial<Room> }
  | { type: "host"; hosting: boolean }
  | { type: "me"; me: Partial<Night["me"]> }
  | { type: "wrapped"; box: Box }
  | { type: "arrive" }
  /** The next beat of the draw. Only from the beat you saw, so two presses are not two beats. */
  | { type: "go"; from: Beat; turn: number }
  | { type: "skip" }
  | { type: "again"; seed: number }
  | { type: "jump"; to: Moment };

/** How many gifts are open. */
export const turnOf = (night: Night) => gifts(night.party).length;

export function reduce(night: Night, action: Action): Night {
  switch (action.type) {
    case "to":
      if (action.place === "draw") {
        const party = createParty(night.party.people);
        return { ...night, place: "draw", here: friends.length, party, beat: "first", next: pick(night, party) };
      }
      return { ...night, place: action.place };
    case "host":
      return { ...night, hosting: action.hosting, place: action.hosting ? "room" : "join" };
    case "room":
      return { ...night, room: { ...night.room, ...action.room } };
    case "me":
      return { ...night, me: { ...night.me, ...action.me } };
    case "wrapped":
      return { ...night, mine: action.box, place: "wait" };
    case "arrive":
      return { ...night, here: Math.min(friends.length, night.here + 1) };
    case "go":
      return night.place === "draw" && action.from === night.beat && action.turn === turnOf(night) ? go(night) : night;
    case "skip": {
      let now = night;
      while (now.place === "draw") now = go(now);
      return now;
    }
    case "again":
      return { ...newNight(action.seed), room: night.room, me: night.me };
    case "jump":
      return openAt(action.to);
  }
}

function go(night: Night): Night {
  const { party, next } = night;
  switch (night.beat) {
    case "first":
      return { ...night, party: apply(party, next!), next: null, beat: "ready" };
    case "ready":
      return { ...night, next: pick(night, party), beat: "hop" };
    case "hop":
      return { ...night, beat: "found" };
    case "found":
      return { ...night, beat: "open" };
    case "open": {
      const after = apply(party, next!);
      return { ...night, party: after, next: null, beat: "ready", place: after.closed ? "end" : "draw" };
    }
  }
}

/** Who draws, and whose gift it turned out to be. */
export function turn(night: Night) {
  const to = drawer(night.party);
  const from = night.next?.type === "gift" && (night.beat === "found" || night.beat === "open") ? night.next.giver : undefined;
  return { to: to === undefined ? undefined : guest(night, to), from: from === undefined ? undefined : guest(night, from) };
}
/** It waits for you when it is your turn. The others press by themselves. */
export const waitsForMe = (night: Night) => night.place === "draw" && drawer(night.party) === ME && (night.beat === "ready" || night.beat === "found" || night.beat === "open");

/** Whom the popcorn may land on, and whom it will. */
export function search(night: Night): { among: readonly string[]; found: string } | null {
  const { next, beat, party } = night;
  if (!next || night.place !== "draw" || (beat !== "first" && beat !== "hop")) return null;
  if (next.type === "first") return { among: party.people, found: next.person };
  if (next.type !== "gift") return null;
  const waiting = party.people.filter((id) => !party.chain.includes(id));
  return { among: waiting.length ? waiting : [next.giver], found: next.giver };
}

export const moments = [
  { id: "home", title: "Start" },
  { id: "room", title: "New room" },
  { id: "look", title: "Your character" },
  { id: "wrap", title: "Wrap a gift" },
  { id: "wait", title: "Waiting room" },
  { id: "draw", title: "Gift draw" },
  { id: "end", title: "The end" },
] as const satisfies readonly { id: Place; title: string }[];
export type Moment = (typeof moments)[number]["id"];
export const isMoment = (id: string | null): id is Moment => moments.some((m) => m.id === id);

export function openAt(moment: Moment): Night {
  const start = newNight();
  if (moment === "home" || moment === "room" || moment === "look") return { ...start, place: moment };
  const inside: Night = { ...start, me: { ...start.me, name: "Bam" }, here: friends.length, mine: moment === "wrap" ? null : { ...firstBox, wish: ideas[1] } };
  if (moment === "draw") return reduce(inside, { type: "to", place: "draw" });
  if (moment === "end") return reduce(reduce(inside, { type: "to", place: "draw" }), { type: "skip" });
  return { ...inside, place: moment };
}

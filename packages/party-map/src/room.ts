/**
 * What the map needs to know about the room, and what it can ask of it.
 * Every chance and every winner is decided behind RoomSource, never in a component or in the drawing.
 */
import type { Point, Zone } from "./island";
import type { GiftArt, Look } from "./look";

export type Mode = "free" | "draw" | "prize";
export type Cheer = "heart" | "clap" | "laugh" | "popper";
export type Greeting = "Hi!" | "♥" | "Ha ha";
export type Together = "wave" | "five" | "heart" | "dance" | "cake" | "walk";
export type Invite = Extract<Together, "five" | "dance" | "walk">;
export const prizeNames = ["iPhone", "iPad"] as const;

export interface Person extends Point {
  id: number;
  name: string;
  look: Look;
  /** Position one step ago, for smooth drawing between steps. */
  px: number;
  py: number;
  tx: number;
  ty: number;
  /** 1 looks right, -1 looks left. */
  dir: 1 | -1;
  walking: boolean;
  /** Seconds until the next idea. */
  wait: number;
  /** Speed to use when in a hurry. */
  rush: number;
  onStage: boolean;
  seat: Point;
  /** A gift being carried to the stage, and a gift received. */
  brings: GiftArt | null;
  got: GiftArt | null;
  cake: number;
  /** Busy with somebody, so do not walk off. */
  held: boolean;
  follows: Person | null;
  zone: Zone | null;
  hunts: Box | null;
  /** Leaves the crowd to look for boxes. */
  keen: boolean;
  score: number;
  taps: number;
  tapSpeed: number;
  tapAfter: number;
  tapsAlong: boolean;
  danceFor: number;
  dancing: boolean;
  stuck: number;
}

export interface Box extends Point {
  id: number;
  art: GiftArt;
  gold: boolean;
  age: number;
  hunter: Person | null;
  taken: boolean;
}

export type DrawStep = "come" | "ask" | "bring" | "give" | "yay" | "next" | "end";
export interface DrawState {
  /** The chain: each person receives from the next one, the last from the first. */
  order: Person[];
  numbers: string[];
  round: number;
  step: DrawStep;
  time: number;
  drawer: Person;
  owner: Person | null;
  /** The gift flying from the owner to the drawer. */
  flying: { art: GiftArt; from: Person; to: Person; t: number } | null;
}
export type PrizeStep = "ready" | "count" | "go" | "open" | "roll" | "win";
export interface PrizeState {
  index: number;
  step: PrizeStep;
  time: number;
  power: number;
  goal: number;
  count: number;
  lid: number;
  /** The name on the roller right now. */
  rolling: Person | null;
  winner: Person | null;
  took: number;
}
export interface PhotoState { time: number; friends: Person[]; count: number }

export interface RoomState {
  time: number;
  mode: Mode;
  people: Person[];
  me: Person;
  /** You walk around by yourself while the others watch the stage. */
  away: boolean;
  boxes: Box[];
  crowdAt: Record<Zone, number>;
  present: { open: number; hold: number; rest: number; need: number };
  cheers: number;
  draw: DrawState | null;
  prize: PrizeState | null;
  photo: PhotoState | null;
  invite: { from: Person; kind: Invite; asked: boolean; time: number } | null;
  train: Person[];
}

export type RoomEvent =
  /** The list of people, or what they are doing, was replaced. */
  | { type: "reset" }
  | { type: "say"; who: Person; text: string; seconds: number }
  | { type: "hop"; who: Person }
  | { type: "together"; kind: Together; who: Person }
  | { type: "bye"; who: Person }
  | { type: "cheer"; who: Person; kind: Cheer }
  | { type: "tap"; who: Person }
  | { type: "found"; who: Person; box: Box; points: number }
  | { type: "present" }
  | { type: "party" }
  | { type: "invite" }
  | { type: "photo-count"; left: number }
  | { type: "photo"; friends: Person[] }
  | { type: "drawn" }
  | { type: "given"; to: Person }
  | { type: "count"; left: number }
  | { type: "opened" }
  | { type: "rolling" }
  | { type: "won"; who: Person };

export type RoomAction =
  /** Walk with keys or the stick: a direction, or 0, 0 to stop. */
  | { type: "steer"; x: number; y: number }
  | { type: "go"; x: number; y: number; hurry?: boolean }
  | { type: "greet"; text: Greeting }
  | { type: "jump" }
  /** Hold on to a friend while the sheet about them is open. */
  | { type: "hold"; who: Person | null }
  | { type: "together"; kind: Together; who: Person }
  | { type: "answer"; yes: boolean }
  | { type: "invites"; on: boolean }
  | { type: "call-friends" }
  | { type: "take-photo" }
  | { type: "cheer"; kind: Cheer }
  | { type: "tap" }
  | { type: "seat" }
  | { type: "to-stage" }
  | { type: "draw-number" }
  | { type: "next-draw" }
  | { type: "start-prize" }
  | { type: "mode"; mode: Mode; prize?: number };

export interface RoomSource {
  readonly state: RoomState;
  /** How big friends are drawn, in map units per unit of their picture. 0.19 is normal. */
  readonly size: number;
  /** Taps asked of each person for a big prize. */
  readonly tapsEach: number;
  setMe(name: string, look: Look): void;
  /** Moves time forward by one fixed step. */
  tick(seconds: number): void;
  send(action: RoomAction): void;
  /** One listener at a time: the map. */
  listen(listener: (event: RoomEvent) => void): () => void;
}

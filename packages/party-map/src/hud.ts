/** What the buttons and cards around the map show. Plain data, so React can compare it. */
import type { Zone } from "./island";
import { prizeNames, type Invite, type Mode, type Person, type RoomAction, type RoomState } from "./room";

export interface Card {
  title: string;
  text?: string;
  /** One big number: 3, 2, 1. */
  big?: boolean;
  /** 0 up to 1. */
  meter?: number;
  action?: { label: string; send: RoomAction };
}
export interface Hud {
  mode: Mode;
  people: number;
  card: Card | null;
  invite: { name: string; text: string } | null;
  /** You left your seat during a draw. */
  away: boolean;
  onStage: boolean;
  score: number;
  /** Your taps while the box fills, or null when it does not. */
  tap: { taps: number; each: number; live: boolean } | null;
  photo: boolean;
}

const nameOf = (p: Person, me: Person) => (p === me ? "You" : p.name);
const inviteText: Record<Invite, string> = { five: "wants a high five", dance: "wants to dance with you", walk: "wants to walk with you" };

function zoneCard(room: RoomState, zone: Zone, seconds: number): Card | null {
  const { present, crowdAt } = room, n = crowdAt[zone];
  if (zone === "Dance floor") return seconds > 4.5 ? null : { title: zone, text: n > 1 ? `${n} friends in step. More friends, more lights` : "Stand here to dance" };
  if (zone === "Photo spot") return { title: zone, text: "Friends nearby will jump in", action: { label: "Take a photo", send: { type: "take-photo" } } };
  if (present.open > 0) return { title: "You opened it together!", text: "Cake for everyone here" };
  return {
    title: zone, text: `${Math.min(n, present.need)} of ${present.need} friends. Open it together`,
    action: n < present.need && room.people.length > 1 ? { label: "Call friends", send: { type: "call-friends" } } : undefined,
  };
}

function drawCard(room: RoomState): Card | null {
  const d = room.draw!, { me } = room, n = d.order.length, gift = `Gift ${d.round + 1} of ${n}`;
  const drawer = nameOf(d.drawer, me), owner = d.owner ? nameOf(d.owner, me) : "", number = d.numbers[(d.round + 1) % n];
  switch (d.step) {
    case "come": return d.round ? { title: `${drawer} ${drawer === "You" ? "are" : "is"} up`, text: gift } : { title: `${drawer} ${drawer === "You" ? "go" : "goes"} first`, text: "Everyone, meet at the stage" };
    case "ask": return d.drawer === me ? { title: "Your turn to draw", text: gift, action: { label: "Draw a number", send: { type: "draw-number" } } } : { title: `${drawer} is drawing…`, text: gift };
    case "bring":
      if (d.owner !== me) return { title: `No.\u00a0${number}, from ${owner}`, text: `${owner}, come up!` };
      if (me.onStage) return { title: `No.\u00a0${number} is on the way`, text: `From you to ${drawer}` };
      return { title: `No.\u00a0${number} is your gift!`, text: `Bring it to ${drawer} on the stage`, action: { label: "Go to the stage", send: { type: "to-stage" } } };
    case "give": case "yay": return { title: `${owner} ${owner === "You" ? "give" : "gives"} No.\u00a0${number} to ${drawer === "You" ? "you" : drawer}`, text: gift };
    case "next": return { title: `${owner} ${owner === "You" ? "draw" : "draws"} next`, text: `${d.round} of ${n} gifts given`, action: { label: "Next draw", send: { type: "next-draw" } } };
    case "end": return { title: "Every gift has a new home", text: "Next up: the big prizes", action: { label: "Open the big prize", send: { type: "mode", mode: "prize", prize: 0 } } };
  }
}

const count = (n: number) => Math.floor(n).toLocaleString("en");
function prizeCard(room: RoomState): Card {
  const z = room.prize!, prize = prizeNames[z.index]!;
  switch (z.step) {
    case "ready": return { title: `Big prize: ${prize}`, text: "Tap together to open it. Everyone has the same chance to win", action: { label: "Start", send: { type: "start-prize" } } };
    case "count": return { title: String(Math.max(1, 4 - z.count)), big: true };
    case "go": return { title: "Tap together!", text: `${count(z.power)} of ${count(z.goal)}`, meter: z.power / z.goal };
    case "open": return { title: "It is open!", text: "Who will get it?" };
    case "roll": return z.rolling ? { title: nameOf(z.rolling, room.me), text: `${prize} goes to…` } : { title: `And the ${prize} goes to…` };
    case "win": {
      const you = z.winner === room.me;
      return {
        title: `${you ? "You win" : `${z.winner!.name} wins`} the ${prize}!`, text: `${room.people.length === 1 ? "You" : `${room.people.length} friends`} opened it in ${z.took.toFixed(1)} s`,
        action: { label: "Next prize", send: { type: "mode", mode: "prize", prize: (z.index + 1) % prizeNames.length } },
      };
    }
  }
}

export interface HudView {
  far: boolean;
  /** The sheet about a friend is open. */
  friend: boolean;
  zone: Zone | null;
  zoneFor: number;
  tapsEach: number;
  photoCount: number;
}
export function readHud(room: RoomState, view: HudView): Hud {
  const { me, prize, invite } = room;
  const card = prize ? prizeCard(room)
    : room.draw ? drawCard(room)
    : room.photo ? (view.photoCount ? { title: String(view.photoCount), big: true } : { title: "Get together!", text: "Say cheese" })
    : view.zone && !view.friend && !invite?.asked && !view.far ? zoneCard(room, view.zone, view.zoneFor) : null;
  return {
    mode: room.mode, people: room.people.length, card, invite: invite?.asked ? { name: invite.from.name, text: inviteText[invite.kind] } : null,
    away: room.away, onStage: me.onStage, score: me.score, photo: !!room.photo,
    tap: prize && (prize.step === "go" || prize.step === "count") ? { taps: me.taps, each: view.tapsEach, live: prize.step === "go" } : null,
  };
}

/** Same words and numbers, so nothing needs to be drawn again. */
export function sameHud(a: Hud, b: Hud) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export const whereIs = (p: Person) =>
  p.hunts ? "Going for a box" : p.follows ? "Walking with you" : p.zone ? { "Dance floor": "On the dance floor", "Big present": "At the big present", "Photo spot": "At the photo spot" }[p.zone]
    : p.y < 760 && Math.abs(p.x - 800) < 320 ? "By the stage" : "Walking around";

/** The five best and you. Same scores share the order of arrival, with you first. */
export function topScores(room: RoomState) {
  const { me } = room;
  const list = [...room.people].sort((a, b) => b.score - a.score || Number(b === me) - Number(a === me)).map((p, i) => ({ id: p.id, place: i + 1, name: nameOf(p, me), score: p.score, me: p === me }));
  const mine = list.findIndex((r) => r.me);
  return mine > 4 ? [...list.slice(0, 5), list[mine]!] : list.slice(0, 5);
}

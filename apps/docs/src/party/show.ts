/** One evening, step by step. Pure: the clock, the sound and the screens live elsewhere. */
import { HOST, ME, MY_NUMBER, others, prizes, type Friend, type Member } from "./cast";
import { apply, candidates, createParty, decide, drawer, gifts, markAbsent, nextPrize, phase, seededRandom, type Party, type PartyEvent } from "./rules";

export type Step =
  | "lobby" | "first" | "roll" | "named" // who goes first
  | "called" | "shake" | "number" | "owner" // one turn of the chain
  | "circle" // everybody has a gift
  | "prize" | "prizeRoll" | "won" // one big prize
  | "end";

/** Where the guest is before they are in the room. */
export type Joining = "code" | "who" | "box" | "in";

export interface Show {
  readonly step: Step;
  readonly joining: Joining;
  readonly me: { readonly name: string; readonly friend: Friend };
  readonly party: Party;
  /** Decided, on its way to every screen, not yet written down. */
  readonly pending: PartyEvent | null;
  readonly seed: number;
  /** Decisions so far. Each one gets its own number from the seed. */
  readonly count: number;
}

/** With this one you are called up first, Boonma wins the iPad and you win the iPhone. */
export const DEMO_SEED = 635;

export type Action =
  | { type: "join" }
  | { type: "who"; name: string; friend: Friend }
  | { type: "box" }
  /** The one big button of the host. `instant` skips the short beats. */
  | { type: "press"; instant?: boolean }
  /** The clock or the roller got to the end of this step. */
  | { type: "beat"; step: Step }
  /** "Not here", or back again. */
  | { type: "absent" }
  | { type: "restart"; seed: number }
  | { type: "jump"; to: Moment };

export function startShow(seed = DEMO_SEED, me: Show["me"] = { name: "Mali", friend: "elephant" }): Show {
  return { step: "lobby", joining: "code", me, party: createParty([ME, ...others.map((o) => o.id)], prizes.map((p) => p.id)), pending: null, seed, count: 0 };
}

const decided = (show: Show): Show => ({ ...show, pending: decide(show.party, seededRandom(Math.imul(show.seed + 1, 7919) + show.count)), count: show.count + 1 });
const written = (show: Show): Show => ({ ...show, party: show.pending ? apply(show.party, show.pending) : show.party, pending: null });
const at = (show: Show, step: Step): Show => ({ ...show, step });

function press(show: Show, instant: boolean): Show {
  switch (show.step) {
    case "lobby":
      return { ...show, joining: "in", step: "first" };
    case "first":
      return at(decided(show), instant ? "named" : "roll");
    case "roll":
      return at(show, "named");
    case "named":
      return at(written(show), "called");
    case "called":
      return at(decided(show), instant ? "owner" : "shake");
    case "shake":
    case "number":
      return at(show, "owner");
    case "owner": {
      const next = written(show);
      return at(next, next.party.closed ? "circle" : "called");
    }
    case "circle":
      return at(show, "prize");
    case "prize": {
      const next = decided(show);
      return candidates(show.party).length ? at(next, instant ? "won" : "prizeRoll") : afterPrize(written(next));
    }
    case "prizeRoll":
      return at(show, "won");
    case "won":
      return afterPrize(written(show));
    case "end":
      return show;
  }
}
const afterPrize = (show: Show) => at(show, phase(show.party) === "prizes" ? "prize" : "end");

export function reduce(show: Show, action: Action): Show {
  switch (action.type) {
    case "join":
      return show.joining === "code" ? { ...show, joining: "who" } : show;
    case "who":
      return { ...show, me: { name: action.name, friend: action.friend }, joining: "box" };
    case "box":
      return { ...show, joining: "in" };
    case "press":
      return press(show, action.instant ?? false);
    case "beat":
      // a late clock must not skip a step somebody already pressed past
      if (action.step !== show.step) return show;
      return show.step === "shake" ? at(show, "number") : press(show, false);
    case "absent": {
      const who = missable(show);
      if (!who) return show;
      const party = markAbsent(show.party, who, !show.party.absent.includes(who));
      return show.step === "won" ? { ...show, party, pending: null, step: "prize" } : { ...show, party };
    }
    case "restart":
      return startShow(action.seed, show.me);
    case "jump":
      return openAt(action.to, show.me);
  }
}

/* ---- reading it ---- */

export const members = (show: Show): readonly Member[] => [{ id: ME, number: MY_NUMBER, ...show.me }, ...others];
export const memberOf = (show: Show, id: string): Member => members(show).find((m) => m.id === id)!;

/** Who is on stage. `owner` is known only once it is shown. */
export function stage(show: Show) {
  const { step, pending, party } = show;
  const receiver = drawer(party);
  if (!["called", "shake", "number", "owner"].includes(step) || !receiver) return null;
  const gift = pending?.type === "gift" ? memberOf(show, pending.giver) : null;
  return { drawer: memberOf(show, receiver), number: step === "number" || step === "owner" ? gift!.number : null, owner: step === "owner" ? gift! : null };
}

/** The name the roller stops on. */
export function rolled(show: Show): Member | null {
  const { pending } = show;
  const id = pending?.type === "first" ? pending.person : pending?.type === "prize" ? pending.winner : null;
  return id ? memberOf(show, id) : null;
}
export const inRoller = (show: Show) => candidates(show.party).map((id) => memberOf(show, id));

export const turn = (show: Show) => ({ now: show.party.chain.length, of: show.party.people.length });
export const isLast = (show: Show) => turn(show).now === turn(show).of;
export const prizeNow = (show: Show) => nextPrize(show.party);
export const wonBy = (show: Show, id: string) => show.party.winners.find((w) => w.winner === id)?.prize;
export const isAbsent = (show: Show, id: string) => show.party.absent.includes(id);

/** What somebody got and gave. The gift on stage counts as soon as its owner is known. */
export function giftsOf(show: Show, id: string) {
  const all = show.step === "owner" && show.pending?.type === "gift" ? [...gifts(show.party), show.pending] : gifts(show.party);
  const from = all.find((g) => g.receiver === id)?.giver;
  const to = all.find((g) => g.giver === id)?.receiver;
  return { from: from ? memberOf(show, from) : null, to: to ? memberOf(show, to) : null };
}

/** The person the quiet "not here" button is about. */
export function missable(show: Show): string | null {
  if (show.step === "called") return drawer(show.party) ?? null;
  if (show.step === "owner") return show.pending?.type === "gift" ? show.pending.giver : null;
  if (show.step === "won") return rolled(show)?.id ?? null;
  return null;
}

/** One line for the top of the screen. */
export function chapter(show: Show): string {
  switch (show.step) {
    case "lobby":
      return "Waiting room";
    case "first": case "roll": case "named":
      return "Gift chain, first name";
    case "called": case "shake": case "number": case "owner":
      return `Gift chain, ${turn(show).now} of ${turn(show).of}`;
    case "circle":
      return "Gift chain, all done";
    case "prize": case "prizeRoll": case "won":
      return `Big prizes, ${prizeNow(show)}`;
    case "end":
      return "Thank you for coming";
  }
}

export interface Words {
  title: string;
  text: string;
}

/** What the host reads, and what the one big button says. */
export function hostWords(show: Show): Words & { button: string } {
  const on = stage(show);
  const prize = prizeNow(show);
  const name = rolled(show)?.name;
  const pool = candidates(show.party).length;
  switch (show.step) {
    case "lobby":
      return { title: "Friends are coming in", text: "They join with this code.", button: "Lock the room and start" };
    case "first":
      return { title: "First name", text: "Everyone is here and the room is locked.", button: "Who goes first?" };
    case "roll":
      return { title: "Rolling", text: "Every phone shows the same names.", button: "Stop now" };
    case "named":
      return { title: `${name} goes first`, text: "They draw, then the chain runs by itself.", button: `Call ${name} up` };
    case "called": {
      const away = isAbsent(show, on!.drawer.id);
      return away
        ? { title: `You draw for ${on!.drawer.name}`, text: "Keep the gift safe until they are back.", button: `Draw for ${on!.drawer.name}` }
        : { title: `${on!.drawer.name} is on stage`, text: "Hold out the jar, then press.", button: `Let ${on!.drawer.name} draw` };
    }
    case "shake":
      return { title: "Shaking the jar", text: "The number comes first, then the name.", button: "Show it now" };
    case "number":
      return { title: `Gift No. ${on!.number}`, text: "Let them look at the table for a second.", button: "Show it now" };
    case "owner": {
      const owner = on!.owner!;
      return {
        title: `${owner.name} gives to ${on!.drawer.name}`,
        text: isAbsent(show, owner.id) ? `Hand over No. ${owner.number} for them.` : isLast(show) ? `${owner.name} went first, so the ring is closed.` : `Take a photo. ${owner.name} stays and draws next.`,
        button: isLast(show) ? "Gift given, close the chain" : "Gift given, next draw",
      };
    }
    case "circle":
      return { title: "Everyone has a gift", text: "Six people, six gifts, nobody left out.", button: "Go to the big prizes" };
    case "prize":
      return pool
        ? { title: `Next prize, the ${prize}`, text: `${pool} ${pool === 1 ? "person" : "people"} in the draw.`, button: `Roll for the ${prize}` }
        : { title: `Next prize, the ${prize}`, text: "Nobody is left in the draw.", button: "Skip this prize" };
    case "prizeRoll":
      return { title: `Rolling for the ${prize}`, text: "Every phone shows the same names.", button: "Stop now" };
    case "won":
      return { title: `${name} wins the ${prize}`, text: "Check they are here first.", button: "Give the prize" };
    case "end":
      return { title: "That was the night", text: `Happy New Year, ${HOST}.`, button: "Start over" };
  }
}

/** What you read on your own phone. */
export function guestWords(show: Show): Words {
  const on = stage(show);
  const { from, to } = giftsOf(show, ME);
  const got = from ? `You got No. ${from.number} from ${from.name}.` : "";
  const wait = `We call you when No. ${MY_NUMBER} is drawn.`;
  const prize = prizeNow(show);
  const mine = wonBy(show, ME);
  const away = isAbsent(show, ME);
  switch (show.step) {
    case "lobby":
      return { title: `${members(show).length} friends are here`, text: `${HOST} starts the party soon.` };
    case "first":
      return { title: "Who goes first?", text: "Your name is in the roller." };
    case "roll":
      return { title: "Here we go", text: "Watch for your name." };
    case "named":
      return rolled(show)!.id === ME ? { title: "You go first", text: "Come to the stage." } : { title: `${rolled(show)!.name} goes first`, text: wait };
    case "called": case "shake": case "number": case "owner": {
      const { drawer: who, owner, number } = on!;
      if (away && (who.id === ME || owner?.id === ME)) return { title: "You are away", text: `${HOST} looks after your gift.` };
      if (owner?.id === ME) return { title: "Come up!", text: `Bring No. ${MY_NUMBER}. It goes to ${who.name}. ${isLast(show) ? "That closes the chain." : "Then you draw next."}` };
      if (who.id === ME) {
        if (owner) return { title: `${owner.name} brings you No. ${number}`, text: "Say thank you." };
        if (number) return { title: `No. ${number}`, text: "Who brought it?" };
        return show.step === "shake" ? { title: "Shaking...", text: "Hold your breath." } : { title: "Your turn", text: "Draw a number from the jar." };
      }
      const title = owner ? `${owner.name} gives to ${who.name}` : number ? `No. ${number}. Who brought it?` : show.step === "shake" ? "Shaking the jar" : `${who.name} is drawing`;
      return { title, text: [got, to ? "" : wait].filter(Boolean).join(" ") };
    }
    case "circle":
      return { title: "Everyone has a gift", text: got };
    case "prize":
      return mine ? { title: `You won the ${mine}`, text: "Now cheer for the others." } : away ? { title: "You are away", text: `Tell ${HOST} when you are back.` } : { title: `Next, the ${prize}`, text: "You are in the draw." };
    case "prizeRoll":
      return { title: "Who will it be?", text: mine ? "Cheer for the others." : `One name wins the ${prize}.` };
    case "won": {
      const more = prizes[prizes.findIndex((p) => p.id === prize) + 1]?.id;
      return rolled(show)!.id === ME
        ? { title: "You won!", text: `The ${prize} is yours. Come up.` }
        : { title: `${rolled(show)!.name} won`, text: more && !mine && !away ? `You are still in for the ${more}.` : "Give them a big hand." };
    }
    case "end":
      return { title: "What a night", text: mine ? `You won the ${mine}.` : "Thank you for coming." };
  }
}

/** You are wanted on stage with your gift. */
export const calledUp = (show: Show) => stage(show)?.owner?.id === ME && !isAbsent(show, ME);

/* ---- looking at one moment without playing ---- */

export const moments = [
  { id: "join", title: "Join" },
  { id: "waiting", title: "Waiting room" },
  { id: "turn", title: "Your turn" },
  { id: "come-up", title: "Come up" },
  { id: "gifts", title: "Everyone has a gift" },
  { id: "prize", title: "Big prize" },
  { id: "won", title: "You won" },
  { id: "after", title: "After the party" },
] as const;
export type Moment = (typeof moments)[number]["id"];
export const isMoment = (id: string | null | undefined): id is Moment => moments.some((m) => m.id === id);

/** Plays the demo party up to a moment, by the same rules. */
export function openAt(moment: Moment, me?: Show["me"]): Show {
  let show = startShow(DEMO_SEED, me);
  if (moment === "join") return show;
  show = { ...show, joining: "in" };
  const there = (s: Show) => {
    switch (moment) {
      case "waiting": return s.step === "lobby";
      case "turn": return s.step === "called" && drawer(s.party) === ME;
      case "come-up": return calledUp(s);
      case "gifts": return s.step === "circle";
      case "prize": return s.step === "prize";
      case "won": return s.step === "won" && rolled(s)?.id === ME;
      default: return s.step === "end";
    }
  };
  while (!there(show) && show.step !== "end") show = press(show, true);
  return show;
}

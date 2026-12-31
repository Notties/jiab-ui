"use client";
import { Button, cn, Confetti, GiftPair, prefersReducedMotion, Progress, Rating, ReactionBar, SearchInput, SpeechBubble, useSound, WishCard } from "@jiab-ui/react";
import { ClapColorIcon, HeartColorIcon, SmileColorIcon } from "@jiab-ui/react/icons";
import { useEffect, useEffectEvent, useState } from "react";
import { Art } from "@/components/art";
import { gifts } from "@/party/rules";
import { Circle } from "./circle";
import { friends, guest, ME, search, turn, turnOf, waitsForMe, type Beat, type Guest, type Night } from "./night";
import { Gift, Page, Sheet, Title, type StepProps } from "./parts";

/** How long the others take before they press, in milliseconds. */
const beats: Partial<Record<Beat, number>> = { ready: 1200, found: 1500, open: 3800 };
const cheers = [
  { value: "heart", label: "Send a heart", icon: <HeartColorIcon /> },
  { value: "clap", label: "Clap", icon: <ClapColorIcon /> },
  { value: "haha", label: "Laugh", icon: <SmileColorIcon /> },
];
const face = (g: Guest) => ({ name: g.name, color: g.color, art: <Art name={g.animal} eager /> });

/** What just happened, in one line. */
function line(night: Night) {
  const { to, from } = turn(night);
  if (!to) return "Who goes first?";
  const mine = to.id === ME;
  if (night.beat === "ready") return mine ? "Your turn to draw!" : `${to.name} ${turnOf(night) ? "draws next" : "goes first!"}`;
  if (night.beat === "hop") return mine ? "Whose gift will you get?" : `Whose gift will ${to.name} get?`;
  return mine ? `You get the gift of ${from!.name}!` : from!.id === ME ? `${to.name} gets your gift!` : `${to.name} gets the gift of ${from!.name}`;
}

/** 8. The popcorn finds whose gift comes next. Whoever it came from draws after that. */
export function Draw({ night, send }: StepProps) {
  const play = useSound();
  const [cheered, setCheered] = useState(0);
  const { beat } = night;
  const at = turnOf(night);
  const all = friends.length + 1;
  const { to, from } = turn(night);
  const mine = waitsForMe(night);
  const go = () => send({ type: "go", from: beat, turn: at });

  useEffect(() => {
    const wait = beats[beat];
    if (!wait || mine) return;
    const clock = setTimeout(() => send({ type: "go", from: beat, turn: at }), wait);
    return () => clearTimeout(clock);
  }, [beat, at, mine, send]);

  const opened = useEffectEvent(() => {
    if (from?.id === ME || to?.id === ME) play("claim");
  });
  useEffect(() => {
    if (beat === "open") opened();
  }, [beat]);

  const text = line(night);
  const press = { ready: "Toss it!", found: "Open it", open: "Thank you!" }[beat as "ready"];
  const drawn = gifts(night.party).some((g) => g.receiver === ME);
  return (
    <Page>
      <Sheet className="flex-none grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3.5">
        <Progress label="Gift draw" value={at} max={all} valueText={`Gift ${Math.min(all, at + 1)} of ${all}`} />
        <Button size="sm" variant="quiet" onClick={() => send({ type: "skip" })}>Skip</Button>
      </Sheet>
      <div aria-live="polite" className="grid min-h-9 place-items-center text-center text-white"><Title still={at > 0 || beat !== "first"}>{text}</Title></div>
      <div className="relative my-auto">
        <Circle
          people={[guest(night, ME), ...friends]}
          middle={night.room.middle}
          search={search(night)}
          searchKey={`${beat} ${at}`}
          onFound={go}
          lit={beat === "ready" ? [to?.id] : from ? [to?.id, from.id] : []}
          cheers={cheered}
        />
        {beat === "open" && from && (
          <div className="absolute inset-0 z-95 grid place-items-center">
            <WishCard look={night.room.middle === "corn" ? "popcorn" : "marshmallow"} from={from.name} className="max-w-72 moving:animate-pop">{from.box.wish}</WishCard>
          </div>
        )}
        {beat === "open" && to?.id === ME && <Confetti sound={false} className="z-96" />}
      </div>
      {/* it keeps its height, so nothing below it jumps */}
      <div className="grid min-h-34 flex-none [@media(max-height:700px)]:min-h-28 items-center">
        {to && from ? (
          <GiftPair key={at} from={face(from)} to={face(to)} gift={<Gift box={from.box} open={beat === "open"} />} yours={to.id === ME || from.id === ME} className="moving:animate-pop" />
        ) : (
          to && <SpeechBubble key={to.id} className="mx-auto" art={<Art name={to.animal} eager />}>{beat === "hop" ? "Oh, where will it land?" : to.id === ME ? "I toss the popcorn, and it picks." : "Here we go!"}</SpeechBubble>
        )}
      </div>
      <ReactionBar label="Send a cheer" reactions={cheers} size="sm" onReact={() => setCheered((n) => n + 1)}>
        {/* always the same button, so the focus stays on it from one press to the next */}
        <Button disabled={!mine} focusableWhenDisabled onClick={go}>{mine ? press : drawn ? "All done" : "Not yet"}</Button>
      </ReactionBar>
    </Page>
  );
}

/** 9. Who got whose gift. */
export function End({ night, send }: StepProps) {
  const [find, setFind] = useState("");
  const [read, setRead] = useState<string | null>(null);
  const [stars, setStars] = useState(0);
  const all = gifts(night.party).map((g) => ({ from: guest(night, g.giver), to: guest(night, g.receiver) }));
  const got = all.find((g) => g.to.id === ME)!;
  const gave = all.find((g) => g.from.id === ME)!;
  const word = find.trim().toLowerCase();
  const rest = all.filter((g) => (word ? [g.from.name, g.to.name].some((n) => n.toLowerCase().includes(word)) : g !== got && g !== gave));
  const pair = ({ from, to }: (typeof all)[number], title?: string) => {
    const open = read === from.id;
    return <GiftPair key={from.id} title={title} from={face(from)} to={face(to)} yours={from.id === ME || to.id === ME} gift={<Gift box={from.box} open={open} />} label={(a, b) => `${a} gave ${b} a gift. Read the wish`} onClick={() => setRead(open ? null : from.id)} />;
  };
  const wish = all.find((g) => g.from.id === read);
  return (
    <Page>
      <Confetti key={night.seed} />
      <Title className="mt-2 text-center text-[2rem] text-white">Everybody has a gift!</Title>
      <Sheet className="gap-3">
        <div className="grid grid-cols-2 gap-2.5">
          {pair(got, "You got")}
          {pair(gave, "You gave")}
        </div>
        <div aria-live="polite" className={cn(wish && "pb-1")}>
          {wish ? <WishCard key={read} from={`${wish.from.name} to ${wish.to.name}`} className={cn("mx-auto", !prefersReducedMotion() && "animate-pop")}>{wish.from.box.wish}</WishCard> : <p className="text-center text-body text-ink-soft">Press a gift to read its wish.</p>}
        </div>
      </Sheet>
      <Sheet className="gap-3">
        <SearchInput label="Find a friend" value={find} onValueChange={setFind} found={word ? `${rest.length} found` : undefined} />
        {rest.length ? <div className="grid grid-cols-2 gap-2.5">{rest.map((g) => pair(g))}</div> : <p className="py-3 text-center text-lead text-ink-soft">Nobody has that name here.</p>}
      </Sheet>
      <Sheet>
        <Rating label="How was the night?" value={stars} onValueChange={setStars} words={["Not for me", "Fine", "Nice", "Lovely", "The best ever"]} success={stars > 0 && "Thank you for telling us!"} />
      </Sheet>
      <Button size="lg" fullWidth className="flex-none" onClick={() => send({ type: "again", seed: night.seed + 1 })}>Have another night</Button>
    </Page>
  );
}

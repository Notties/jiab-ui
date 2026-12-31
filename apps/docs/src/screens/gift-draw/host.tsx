"use client";
import { Avatar, Button, CopyIcon, cn, Confetti, IconButton, MuteIcon, SoundIcon, StepList, TopBar, useToast, type StepItem } from "@jiab-ui/react";
import { Art } from "@/components/art";
import { setLook, useLook } from "@/components/look";
import { ME, PARTY_NAME, prizeArt, prizes, ROOM_CODE } from "@/party/cast";
import { giftsOf, hostWords, isAbsent, members, memberOf, missable, prizeNow, rolled, stage, turn, wonBy, type Show } from "@/party/show";
import { Face, Heading, Named, Roller, Screen, Stage, type HeadingTag } from "./parts";
import type { PartyControls } from "./use-party";

const panel = "surface-panel raised relative rounded-[1.625rem] px-3.5 py-4";

/** The phone of the person who runs the party. One big button, always in the same place. */
export function Host({ party, as }: { party: PartyControls; as: HeadingTag }) {
  const { show, send, press } = party;
  const { step } = show;
  const { sound } = useLook();
  const words = hostWords(show);
  const missing = missable(show);
  const missed = missing && isAbsent(show, missing);
  const chain = stage(show);
  const prizeTime = step === "prize" || step === "prizeRoll" || step === "won";

  return (
    <Screen>
      <TopBar
        start={<Avatar color="var(--jiab-rare)" className="size-12.5 [&>img]:m-0 [&>img]:w-full"><Art name="gift" eager /></Avatar>}
        title={PARTY_NAME}
        text="You are the host"
        end={<IconButton size="sm" label="Sound" pressed={sound} icon={sound ? <SoundIcon /> : <MuteIcon />} onClick={() => setLook({ sound: !sound })} />}
      />
      <div className="relative flex min-h-60 flex-1 flex-col">
        <div tabIndex={0} role="region" aria-label="Host screen" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto rounded-[2rem] [--ring-offset:-4px] focus-visible:focus-ring">
          <section className={panel}>
            <div className="mb-3 flex items-center gap-2 px-1">
              <div className="min-w-0 flex-1">
                <Heading as={as} className="text-[1.5rem]">{words.title}</Heading>
                <p className="text-body leading-snug font-semibold text-ink-soft"><Named text={words.text} /></p>
              </div>
              {prizeTime && <Art name={prizeArt(prizeNow(show))} eager className="w-17 flex-none" />}
            </div>
            {step === "lobby" && <Invite />}
            {(step === "first" || step === "roll" || step === "named" || prizeTime) && <Roller key={prizeNow(show) && show.party.closed ? prizeNow(show) : "first"} party={party} />}
            {chain && <Stage show={show} />}
            {step === "circle" && <Art name="gift" eager className="mx-auto w-33" />}
            {step === "end" && <Winners show={show} />}
            {missing && (
              <div className="mt-3.5 flex justify-center">
                <Button size="sm" variant="quiet" sound="close" onClick={() => send({ type: "absent" })}>
                  <span><Named text={step === "won" ? "Not here, draw again" : `${memberOf(show, missing).name} is ${missed ? "back" : "not here"}`} /></span>
                </Button>
              </div>
            )}
          </section>
          {step !== "lobby" && (
            <section className={panel}>
              <h3 className="mb-2 px-1 text-label font-bold">Tonight</h3>
              <StepList sound={false} label="Tonight" steps={tonight(show)} />
            </section>
          )}
          <Everyone show={show} />
        </div>
        {(step === "won" || step === "circle") && <Confetti key={`${step} ${rolled(show)?.id}`} />}
      </div>
      <Button size="lg" fullWidth sound={false} className="px-4 text-[1.375rem]" onClick={press}><span><Named text={words.button} /></span></Button>
    </Screen>
  );
}

function Invite() {
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/screens/gift-draw?code=${ROOM_CODE}`);
      toast.show({ title: "Link copied", text: "Send it to your friends.", tone: "success", seconds: 3 });
    } catch {
      toast.show({ title: "Could not copy", text: "Read the code out loud instead.", tone: "danger" });
    }
  };
  return (
    <div className="grid gap-3">
      <p aria-label={`Room code ${ROOM_CODE.split("").join(" ")}`} className="flex items-center justify-center gap-2 rounded-[1.25rem] bg-paper py-2.5 text-[2.5rem] leading-tight font-bold tracking-wider text-ink contrast-line">
        {ROOM_CODE.slice(0, 3)}<span aria-hidden="true" className="h-1.75 w-4 rounded-full bg-accent" />{ROOM_CODE.slice(3)}
      </p>
      <Button variant="quiet" size="sm" fullWidth icon={<CopyIcon />} onClick={copy}>Copy link</Button>
    </div>
  );
}

function Winners({ show }: { show: Show }) {
  return (
    <ul className="grid gap-2">
      {show.party.winners.map(({ prize, winner }) => (
        <li key={prize} className="flex min-h-18 items-center gap-3 rounded-full bg-panel-soft py-2 pr-4 pl-2 text-label font-bold contrast-line">
          {winner ? <Face member={memberOf(show, winner)} /> : <span className="size-14" />}
          <span className="min-w-0 flex-1 leading-[1.4]">{winner ? <Named text={memberOf(show, winner).name} /> : "Not given"}<small className="block text-note leading-tight font-semibold text-ink-soft">{prize}</small></span>
          <Art name={prizeArt(prize)} eager className="w-12" />
        </li>
      ))}
    </ul>
  );
}

/** The run of the show. */
function tonight(show: Show): StepItem[] {
  const { step, party } = show;
  const { now, of } = turn(show);
  const start = party.chain[0];
  const given = party.closed ? of : Math.max(0, now - 1) + (step === "owner" ? 1 : 0);
  return [
    { title: "First name", note: start ? <Named text={memberOf(show, start).name} /> : "Name roller", state: start ? "done" : "now" },
    { title: "Gift chain", note: `${given} of ${of} gifts`, state: party.closed && step !== "circle" ? "done" : start ? "now" : "todo" },
    ...prizes.map(({ id }, i): StepItem => {
      const result = party.winners[i];
      const now = !result && prizeNow(show) === id && (step === "prize" || step === "prizeRoll" || step === "won");
      return { title: id, note: result ? (result.winner ? <Named text={memberOf(show, result.winner).name} /> : "Not given") : "Name roller", state: result ? "done" : now ? "now" : "todo" };
    }),
  ];
}

function Everyone({ show }: { show: Show }) {
  const { step } = show;
  const on = stage(show);
  const landed = step === "named" || step === "won" ? rolled(show)?.id : undefined;
  const here = members(show).filter((m) => m.id !== ME || show.joining === "in");
  const doing = (id: string) => {
    const prize = wonBy(show, id);
    if (prize) return `won the ${prize}`;
    if (landed === id) return step === "won" ? `won the ${prizeNow(show)}` : "goes first";
    if (isAbsent(show, id)) return "not here";
    if (on?.owner?.id === id) return "giving";
    if (on?.drawer.id === id) return on.owner ? "got a gift" : "drawing";
    if (giftsOf(show, id).from) return "has a gift";
    return step === "lobby" ? "is in" : "waiting";
  };
  return (
    <section className={panel}>
      <h3 className="mb-2 px-1 text-label font-bold">{step === "lobby" ? `${here.length} of 6 are here` : "Everyone"}</h3>
      <ul className="grid gap-1">
        {here.map((m) => {
          const busy = landed === m.id || on?.owner?.id === m.id || (!on?.owner && on?.drawer.id === m.id);
          return (
            <li key={m.id} className={cn("flex min-h-13.5 items-center gap-3 rounded-full py-1 pr-4 pl-1.25", busy && "bg-panel-deep")}>
              <Face member={m} className="size-11.5" />
              <span className="min-w-0 text-lead leading-[1.4] font-bold">
                <Named text={m.name} />
                <small className={cn("block text-[0.9375rem] leading-tight font-medium", !busy && "text-ink-soft")}>{`No. ${m.number}, ${doing(m.id)}`}</small>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

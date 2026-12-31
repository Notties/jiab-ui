"use client";
import { Avatar, Button, CheckIcon, cn, CodeInput, Confetti, PictureChoice, StarIcon, Tag, TextInput, Ticket, TopBar, UserIcon, useSound } from "@jiab-ui/react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type Ref } from "react";
import { Art } from "@/components/art";
import { friends, HOST, ME, MY_NUMBER, others, PARTY_NAME, prizeArt, ROOM_CODE, type Friend } from "@/party/cast";
import { calledUp, chapter, giftsOf, guestWords, isAbsent, memberOf, members, prizeNow, rolled, stage, wonBy, type Action, type Show } from "@/party/show";
import { Face, Heading, Named, Roller, Screen, Stage, type HeadingTag } from "./parts";
import type { PartyControls } from "./use-party";

const picture = "w-33 [@media(max-height:700px)]:w-24";
const tones = {
  panel: "surface-panel",
  main: "bg-main text-on-main [--ring:var(--jiab-on-main)]",
  gold: "bg-coin text-on-tone [--ring:var(--jiab-on-tone)]",
};

/** The phone in your hand. */
export function Guest({ party, as, code }: { party: PartyControls; as: HeadingTag; code?: string }) {
  const { show, send, press } = party;
  const heading = useRef<HTMLHeadingElement>(null);
  const mine = useRef(false);
  const act = (action: Action | "press") => {
    mine.current = true;
    if (action === "press") press();
    else send(action);
  };
  const place = `${show.joining} ${show.step}`;
  // focus follows your own press, never what others do
  useEffect(() => {
    if (!mine.current) return;
    mine.current = false;
    heading.current?.focus({ preventScroll: true });
  }, [place]);

  const shared = { show, act, heading, as };
  if (show.joining === "code") return <Join {...shared} code={code} />;
  if (show.joining === "who") return <Who {...shared} />;
  if (show.joining === "box") return <Box {...shared} />;
  return <Inside {...shared} party={party} />;
}

interface Shared {
  show: Show;
  act: (action: Action | "press") => void;
  heading: Ref<HTMLHeadingElement>;
  as: HeadingTag;
}

function Panel({ tone = "panel", className, children }: { tone?: keyof typeof tones; className?: string; children: ReactNode }) {
  return (
    <div className={cn("relative flex min-h-60 flex-1 flex-col raised overflow-y-auto rounded-[1.625rem] px-3.5 py-4 text-center", tones[tone], className)}>
      <div className="relative my-auto grid w-full grid-cols-1 justify-items-center gap-2">{children}</div>
    </div>
  );
}
const Line = ({ children, className }: { children: string; className?: string }) => <p className={cn("max-w-72 text-lead font-semibold text-balance", className)}><Named text={children} /></p>;

const PartyBar = () => <TopBar start={<Avatar color="var(--jiab-rare)" className="size-12.5 [&>img]:m-0 [&>img]:w-full"><Art name="gift" eager /></Avatar>} title={PARTY_NAME} text={`${HOST} invites you`} />;

function Join({ act, heading, as, code: known = "" }: Shared & { code?: string }) {
  const id = useId();
  const [code, setCode] = useState(known);
  const [tried, setTried] = useState(false);
  const play = useSound();
  const found = code === ROOM_CODE;
  const error = code.length === 6 && !found ? `No room with that code. Check it with ${HOST}.` : tried && !found ? "Type all 6 letters and numbers." : undefined;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (found) return act({ type: "join" });
    setTried(true);
    play("no");
    document.getElementById(`${id}-code`)?.focus();
  };
  return (
    <Screen>
      <PartyBar />
      <Panel>
        <Art name="popper" eager className={picture} />
        <Heading as={as} ref={heading}>Join the party</Heading>
        <form id={id} noValidate onSubmit={submit} className="mt-2 w-full text-left">
          <CodeInput id={`${id}-code`} label="Room code" value={code} onValueChange={(next) => { setCode(next); setTried(false); }} hint="In this demo it is NAK227." success={found && `Found it: the party of ${HOST}.`} error={error} />
        </form>
      </Panel>
      <Button type="submit" form={id} size="lg" fullWidth>Join</Button>
    </Screen>
  );
}

function Who({ show, act, heading, as }: Shared) {
  const id = useId();
  const [name, setName] = useState(show.me.name);
  const [friend, setFriend] = useState<Friend>(show.me.friend);
  const [tried, setTried] = useState(false);
  const play = useSound();
  const nick = name.trim();
  const taken = others.some((o) => o.name.toLowerCase() === nick.toLowerCase());
  const error = taken ? `${nick} is taken. Try "${nick} B".` : nick.length > 16 ? "Keep it to 16 letters." : tried && !nick ? "Type the name your friends call you." : undefined;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (nick && !error) return act({ type: "who", name: nick, friend });
    setTried(true);
    play("no");
    document.getElementById(`${id}-name`)?.focus();
  };
  return (
    <Screen>
      <div className="contents [@media(max-height:700px)]:hidden"><PartyBar /></div>
      <Panel className="[@media(max-height:700px)]:py-1.5">
        <Heading as={as} ref={heading} className="[@media(max-height:700px)]:text-2xl">Who are you?</Heading>
        <form id={id} noValidate onSubmit={submit} className="grid w-full gap-3.5 text-left [@media(max-height:700px)]:gap-2">
          <TextInput id={`${id}-name`} label="Your nickname" icon={<UserIcon />} value={name} onValueChange={setName} max={16} autoComplete="nickname" error={error} />
          <PictureChoice label="Pick your friend" value={friend} onValueChange={setFriend} options={friends.map((f) => ({ ...f, art: <Art name={f.value} eager /> }))} />
        </form>
      </Panel>
      <Button type="submit" form={id} size="lg" fullWidth>That is me</Button>
    </Screen>
  );
}

function Box({ show, act, heading, as }: Shared) {
  return (
    <Screen>
      <GuestBar show={show} text="One thing to do" />
      <Panel>
        <Art name="gift-numbered" eager className={picture} />
        <Heading as={as} ref={heading}>{`Your gift is No. ${MY_NUMBER}`}</Heading>
        <b aria-hidden="true" className="my-1 rounded-[1.25rem] bg-paper px-9 text-[5.5rem] leading-[1.25] font-bold tracking-wide text-ink tabular-nums contrast-line [@media(max-height:700px)]:text-7xl">{MY_NUMBER}</b>
        <Line>Write this number on your box and put it on the table.</Line>
      </Panel>
      <Button size="lg" fullWidth onClick={() => act({ type: "box" })}>It is on the table</Button>
    </Screen>
  );
}

const GuestBar = ({ show, text }: { show: Show; text: string }) => <TopBar start={<Face member={memberOf(show, ME)} className="size-12.5" />} title={show.me.name} text={text} />;

function Inside({ show, act, heading, as, party }: Shared & { party: PartyControls }) {
  const { step } = show;
  const { title, text } = guestWords(show);
  const on = stage(show);
  const away = isAbsent(show, ME);
  const called = calledUp(show);
  const won = step === "won" && rolled(show)?.id === ME;
  const drawing = on?.drawer.id === ME;
  const words = (
    <>
      <Heading as={as} ref={heading}>{title}</Heading>
      <Line className={cn(called && "text-label font-bold")}>{text}</Line>
    </>
  );

  let panel: ReactNode;
  if (step === "lobby")
    panel = (
      <Panel>
        <ul aria-label="Who is here" className="mb-2 grid grid-cols-3 gap-x-5 gap-y-2.5">
          {members(show).map((m) => (
            <li key={m.id} className="grid justify-items-center gap-0.5 text-body leading-[1.45] font-semibold"><Face member={m} className="size-18 [@media(max-height:700px)]:size-15" /><Named text={m.name} /></li>
          ))}
        </ul>
        {words}
      </Panel>
    );
  else if (step === "first" || step === "roll" || step === "named" || step === "prizeRoll" || (step === "won" && !won))
    panel = (
      <Panel key={prizeNow(show) && show.party.closed ? prizeNow(show) : "first"}>
        <Roller party={party} quiet={as === "h4"} />
        <div className="mt-2 grid min-h-28 [@media(max-height:700px)]:min-h-22 content-center justify-items-center gap-1">{words}</div>
      </Panel>
    );
  else if (called)
    panel = (
      <Panel key="called" tone="main">
        <span className="relative moving:animate-pop">
          <Face member={on!.drawer} className="size-33 [@media(max-height:700px)]:size-24" />
          <Art name="gift-numbered" eager className="absolute -right-9 -bottom-3 w-18" />
        </span>
        <Heading as={as} ref={heading} className="mt-2 text-4xl leading-[1.35]">{title}</Heading>
        <Line className="text-label font-bold">{text}</Line>
      </Panel>
    );
  else if (on && drawing)
    panel = (
      <Panel key="turn">
        {on.owner ? (
          <Face member={on.owner} className="size-33 moving:animate-pop [@media(max-height:700px)]:size-24" />
        ) : (
          <Art key={on.number ?? "jar"} name={on.number ? "gift-numbered" : "jar"} eager className={cn(picture, "origin-[50%_96%]", step === "shake" && "moving:animate-rattle", on.number && "moving:animate-pop")} />
        )}
        {words}
      </Panel>
    );
  else if (on)
    panel = (
      <Panel key="stage" className="px-2.5">
        <Heading as={as} ref={heading} className="mb-1.5 grid min-h-[2lh] place-items-center text-[1.625rem]">{title}</Heading>
        <Stage show={show} />
        <Line className="mt-2.5">{text}</Line>
      </Panel>
    );
  else if (step === "end") panel = <Receipt show={show} words={words} />;
  else
    panel = (
      <Panel key={won ? "won" : step} tone={won ? "gold" : "panel"}>
        <Art name={step === "circle" ? "gift" : prizeArt(won || !wonBy(show, ME) ? prizeNow(show) : wonBy(show, ME))} eager className={cn(picture, won && "w-40 moving:animate-pop")} />
        {words}
      </Panel>
    );

  const { to } = giftsOf(show, ME);
  return (
    <Screen>
      <GuestBar show={show} text={chapter(show)} />
      <div className="relative flex min-h-60 flex-1 flex-col">
        {panel}
        {(won || step === "circle") && <Confetti key={`confetti ${step}`} />}
      </div>
      {step === "called" && drawing && !away && <Button size="lg" fullWidth sound={false} onClick={() => act("press")}>Draw</Button>}
      {step !== "end" && (
        <Ticket
          art={<Art name="gift" eager />}
          label="Your gift"
          number={MY_NUMBER}
          tag={called ? <Tag variant="coin" icon={<StarIcon />}>Drawn</Tag> : to ? <Tag variant="go" icon={<CheckIcon />}>Given</Tag> : <Tag>In</Tag>}
        />
      )}
    </Screen>
  );
}

function Receipt({ show, words }: { show: Show; words: ReactNode }) {
  const { from, to } = giftsOf(show, ME);
  const prize = wonBy(show, ME);
  const rows = [
    ["You got", from ? `No. ${from.number}, from ${from.name}` : "Nothing yet"],
    ["You gave", to ? `No. ${MY_NUMBER}, to ${to.name}` : "Nothing yet"],
    ["Big prize", prize ?? "Next year"],
  ] as const;
  return (
    <Panel key="end">
      <span className="relative">
        <Face member={memberOf(show, ME)} className="size-33 [@media(max-height:700px)]:size-24" />
        <Art name={prize ? prizeArt(prize) : "gift"} eager className="absolute -right-8 -bottom-2 w-18" />
      </span>
      {words}
      <dl className="mt-3 grid w-full gap-2 rounded-[1.25rem] bg-paper px-4.5 py-4 text-left text-ink contrast-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-3">
            <dt className="text-body font-semibold text-ink-soft">{label}</dt>
            <dd className="text-body font-bold"><Named text={value} /></dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

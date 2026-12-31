"use client";
import { cheerUrl, Joystick, places, topScores, useHoldToTap, useHud, whereIs, type Cheer, type Greeting, type PartyEngine, type Person, type Together } from "@jiab-ui/party-map";
import { Button, Dialog, DialogClose, EyeIcon, GiftIcon, HeartIcon, IconButton, Switch, TextInput, UsersIcon, useSound } from "@jiab-ui/react";
import { useEffect, useState, type ReactNode } from "react";
import { Face, Panel } from "./pieces";

const together: readonly { kind: Together; label: string }[] = [
  { kind: "wave", label: "Wave" }, { kind: "five", label: "High five" }, { kind: "heart", label: "Send love" },
  { kind: "dance", label: "Dance" }, { kind: "cake", label: "Share cake" }, { kind: "walk", label: "Walk together" },
];
const cheers: readonly { kind: Cheer; label: string; art: string }[] = [
  { kind: "heart", label: "Love", art: cheerUrl("heart") }, { kind: "clap", label: "Clap", art: cheerUrl("clap") },
  { kind: "laugh", label: "Ha ha", art: cheerUrl("laugh") }, { kind: "popper", label: "Party", art: "/art/popper.svg" },
];
const round = "pointer-events-auto cursor-pointer touch-manipulation select-none key springy rounded-full bg-paper font-bold focus-visible:focus-ring";

export type Open = "find" | "scores" | null;

export function MapHud({ engine, friend, setFriend, photo, closePhoto, corner, open, setOpen }: {
  engine: PartyEngine;
  friend: Person | null;
  setFriend: (who: Person | null) => void;
  photo: { url: string; names: string[] } | null;
  closePhoto: () => void;
  /** The debug button, when it is not hidden. */
  corner: ReactNode;
  open: Open;
  setOpen: (open: Open) => void;
}) {
  const hud = useHud(engine);
  const play = useSound();
  const [invites, setInvites] = useState(true);
  const [far, setFar] = useState(false);
  const free = hud.mode === "free", hunting = hud.mode === "draw" && hud.away && !hud.onStage, walking = free || hunting;
  const busy = !!friend || !!open || hud.photo;
  // walking somewhere from a list or a card ends the far view inside the engine
  const showFar = far && engine.far;
  const look = (on: boolean) => { engine.setFar(on); setFar(on); };
  const show = (next: Open) => { setFriend(null); setOpen(next); };
  const { card, invite, tap } = hud;

  return (
    <div className="pointer-events-none absolute inset-0 z-10 text-body [--ring:var(--jiab-ink)]">
      <div className="absolute inset-x-3 top-[max(0.75rem,env(safe-area-inset-top))] flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <p className="grid min-h-11.5 content-center key rounded-full bg-paper px-4 leading-tight font-bold">
            Party island
            <span className="text-note font-medium text-ink-soft">{hud.people} here</span>
          </p>
          {corner}
        </div>
        <div className="pointer-events-auto flex gap-2">
          <IconButton size="sm" label="See all" icon={<EyeIcon />} pressed={showFar} onClick={() => look(!showFar)} />
          <IconButton size="sm" label="Find a friend or a place" icon={<UsersIcon />} aria-expanded={open === "find"} onClick={() => show(open === "find" ? null : "find")} />
        </div>
      </div>

      {invite ? (
        <div role="group" aria-label="Invite" className="surface-panel pointer-events-auto absolute inset-x-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] mx-auto max-w-80 raised rounded-3xl px-4 pt-3 pb-4 text-center moving:animate-pop">
          <p className="text-label leading-snug font-bold">{invite.name}<span className="block text-body font-medium text-ink-soft">{invite.text}</span></p>
          <div className="mt-2.5 flex justify-center gap-2.5">
            <Button size="sm" variant="quiet" onClick={() => engine.send({ type: "answer", yes: false })}>Not now</Button>
            <Button size="sm" onClick={() => engine.send({ type: "answer", yes: true })}>Sure!</Button>
          </div>
        </div>
      ) : card && !open && !photo && (
        <div data-party="card" className="surface-panel absolute inset-x-3 top-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] mx-auto grid max-w-75 justify-items-center gap-2 raised rounded-3xl px-4 pt-2.5 pb-3 text-center lg:right-auto lg:mx-0 lg:w-90 lg:max-w-none lg:gap-3 lg:rounded-[2rem] lg:p-5 lg:text-lead">
          <div className="w-full leading-snug">
            <b className={card.big ? "block text-5xl leading-none lg:text-7xl" : "block text-label leading-snug text-balance lg:text-3xl"}>{card.title}</b>
            {card.meter !== undefined && (
              <span role="progressbar" aria-label="Power" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(card.meter * 100)} className="my-1.5 block h-5 overflow-hidden rounded-full bg-panel-deep">
                {/* no transition here: starting one makes the browser miss about ten frames while everybody taps */}
                <span className="block h-full rounded-full bg-main" style={{ width: `${card.meter * 100}%` }} />
              </span>
            )}
            {card.text && <span className="block text-ink-soft tabular-nums">{card.text}</span>}
          </div>
          {card.action && <Button size="sm" className="pointer-events-auto" onClick={() => engine.send(card.action!.send)}>{card.action.label}</Button>}
        </div>
      )}

      {!busy && !showFar && (
        <div className="absolute inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))]">
          {walking && (
            <div className="flex items-end justify-between px-4">
              <div className="grid justify-items-start gap-3.5">
                <button type="button" aria-label={`Box hunt, score ${hud.score}`} aria-expanded={false} className={`${round} flex min-h-11.5 items-center gap-1.5 pr-4 pl-3 text-label`} onClick={() => { play("open"); show("scores"); }}>
                  <GiftIcon className="size-6 text-accent" />
                  {hud.score}
                </button>
                <Joystick engine={engine} className="pointer-events-auto" />
              </div>
              {hunting ? <Button className="pointer-events-auto" onClick={() => engine.send({ type: "seat" })}>Watch the stage</Button> : <Greetings engine={engine} />}
            </div>
          )}
          {!walking && !tap && (
            <div role="group" aria-label="Cheer" className="flex justify-center gap-2">
              {cheers.map((c) => (
                <button key={c.kind} type="button" aria-label={c.label} className={`${round} grid h-14.5 w-15 place-items-center`} onClick={() => engine.send({ type: "cheer", kind: c.kind })}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a small local drawing */}
                  <img src={c.art} alt="" className="size-9" draggable={false} />
                </button>
              ))}
              {hud.mode === "draw" && !hud.onStage && <IconButton label="Hunt boxes" icon={<GiftIcon />} variant="coin" className="pointer-events-auto h-14.5 w-15" onClick={() => engine.walkToBox()} />}
            </div>
          )}
          {tap && <TapButton engine={engine} taps={tap.taps} each={tap.each} live={tap.live} />}
        </div>
      )}

      {open === "scores" && <Scores engine={engine} onClose={() => setOpen(null)} />}
      {open === "find" && (
        <Find
          engine={engine}
          invites={invites}
          setInvites={(on) => { setInvites(on); engine.send({ type: "invites", on }); }}
          onClose={() => setOpen(null)}
          onMeet={(who) => { setOpen(null); setFriend(who); }}
        />
      )}
      {friend && !open && (
        <Panel title={friend.name} onClose={() => setFriend(null)}>
          <div className="mb-3 flex items-center gap-3 pl-1">
            <Face engine={engine} who={friend} />
            <p className="text-ink-soft">{whereIs(friend)}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {together.map((t) => (
              <Button key={t.kind} size="sm" variant={t.kind === "five" ? "primary" : "quiet"} className="min-h-13.5 rounded-[1.25rem] px-1.5 text-body leading-tight" sound={false} onClick={() => { engine.send({ type: "together", kind: t.kind, who: friend }); if (t.kind === "walk") setFriend(null); }}>
                {t.kind === "walk" && friend.follows ? "Say bye" : t.label}
              </Button>
            ))}
          </div>
        </Panel>
      )}
      <Dialog open={!!photo} onOpenChange={(now) => { if (!now) closePhoto(); }} title="Nice photo!" actions={<DialogClose variant="primary">Keep going</DialogClose>}>
        {photo && (
          <span className="grid gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- made on this device a moment ago */}
            <img src={photo.url} alt={`You with ${photo.names.join(", ")}`} className="aspect-square w-full rounded-3xl border-8 border-paper" />
            {["You", ...photo.names.slice(0, 2)].join(", ")}{photo.names.length > 2 && ` and ${photo.names.length - 2} more`}
          </span>
        )}
      </Dialog>
    </div>
  );
}

function Greetings({ engine }: { engine: PartyEngine }) {
  const greet = (text: Greeting) => () => engine.send({ type: "greet", text });
  const button = `${round} grid h-13 w-14.5 place-items-center text-body leading-none`;
  return (
    <div role="group" aria-label="Say something" className="grid grid-cols-2 gap-2.5">
      <button type="button" className={button} onClick={greet("Hi!")}>Hi!</button>
      <button type="button" aria-label="Send a heart to everyone" className={button} onClick={greet("♥")}><HeartIcon className="size-6 text-[#f0506e]" /></button>
      <button type="button" className={button} onClick={greet("Ha ha")}>Ha ha</button>
      <button type="button" className={button} onClick={() => engine.send({ type: "jump" })}>Jump</button>
    </div>
  );
}

function TapButton({ engine, taps, each, live }: { engine: PartyEngine; taps: number; each: number; live: boolean }) {
  const { start, stop } = useHoldToTap(() => engine.send({ type: "tap" }));
  return (
    <button
      type="button"
      data-party="tap"
      className="pointer-events-auto mx-auto grid size-32 cursor-pointer touch-manipulation place-content-center rounded-full border-8 border-white/75 bg-main bg-clip-padding text-center text-on-main select-none focus-visible:focus-ring aria-disabled:opacity-60 [@media(max-height:700px)]:size-26 moving:transition-transform moving:active:scale-90"
      aria-disabled={!live}
      onPointerDown={(e) => { if (!e.button) start(); }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onPointerLeave={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(); }}
      onKeyUp={stop}
      onBlur={stop}
      onClick={(e) => { if (!e.detail && e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType) engine.send({ type: "tap" }); }}
    >
      <b className="text-3xl leading-none">{taps >= each * 2 ? "Wow!" : taps >= each ? "Great!" : "Tap!"}</b>
      <span className="text-label font-bold tabular-nums">{taps} / {each}</span>
    </button>
  );
}

function Scores({ engine, onClose }: { engine: PartyEngine; onClose: () => void }) {
  const [rows, setRows] = useState(() => topScores(engine.room.state));
  useEffect(() => {
    const timer = setInterval(() => setRows(topScores(engine.room.state)), 500);
    return () => clearInterval(timer);
  }, [engine]);
  return (
    <Panel title="Box hunt" onClose={onClose} className="sm:mx-0 sm:max-w-80">
      <p className="px-1.5 text-ink-soft">Walk into a box to open it. Gold ones are worth 3. Just for fun.</p>
      <ol className="my-2.5 grid gap-0.5">
        {rows.map((r) => (
          <li key={r.id} className={`grid grid-cols-[2rem_1fr_auto] rounded-2xl px-3 py-1 text-lead ${r.me ? "bg-panel-deep font-bold" : "font-medium"}`}>
            <span className="text-ink-soft tabular-nums">{r.place}</span>{r.name}<b className="tabular-nums">{r.score}</b>
          </li>
        ))}
      </ol>
      <Button fullWidth onClick={() => { engine.walkToBox(); onClose(); }}>Walk to a box</Button>
    </Panel>
  );
}

const MOST = 24;
function Find({ engine, invites, setInvites, onClose, onMeet }: { engine: PartyEngine; invites: boolean; setInvites: (on: boolean) => void; onClose: () => void; onMeet: (who: Person) => void }) {
  const [text, setText] = useState("");
  const { state } = engine.room, free = state.mode === "free";
  const [near] = useState(() => state.people.filter((p) => p !== state.me).sort((a, b) => Number(!!b.follows) - Number(!!a.follows) || Math.hypot(a.x - state.me.x, a.y - state.me.y) - Math.hypot(b.x - state.me.x, b.y - state.me.y)));
  const word = text.trim().toLowerCase(), found = near.filter((p) => p.name.toLowerCase().includes(word));
  return (
    <Panel title="Where to?" onClose={onClose} className="top-[calc(max(0.75rem,env(safe-area-inset-top))+3.5rem)] flex max-h-160 flex-col md:bottom-auto">
      <div className="flex flex-wrap gap-2">
        {places.map((p) => <Button key={p} size="sm" variant="quiet" className="px-4 text-body" onClick={() => { engine.visit(p); onClose(); }}>{p}</Button>)}
      </div>
      {free && (
        <>
          <TextInput className="my-3 gap-0" label={<span className="sr-only">Friend&apos;s name</span>} type="search" placeholder="Find a friend by name" autoComplete="off" value={text} onValueChange={setText} />
          <ul className="min-h-32 flex-1 overflow-y-auto overscroll-contain rounded-3xl bg-paper">
            {found.slice(0, MOST).map((p) => (
              <li key={p.id}>
                <button type="button" className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-3.5 text-left leading-tight -outline-offset-4 hover:bg-panel focus-visible:focus-ring moving:gentle" onClick={() => onMeet(p)}>
                  <Face engine={engine} who={p} className="h-11" />
                  <span><b className="block text-lead">{p.name}</b><span className="text-ink-soft">{whereIs(p)}</span></span>
                </button>
              </li>
            ))}
            {found.length > MOST && <li className="px-4 py-3 text-ink-soft">{found.length - MOST} more. Type a name to find them</li>}
            {!found.length && <li className="px-4 py-3 text-ink-soft">No one by that name</li>}
          </ul>
          <Switch className="mt-3" label="Friends can invite me" checked={invites} onCheckedChange={setInvites} />
        </>
      )}
    </Panel>
  );
}

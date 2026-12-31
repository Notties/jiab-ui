"use client";
import {
  AvatarGroup, Button, CodeInput, ColorChoice, DatePicker, IconButton, InviteCard, PictureChoice, RepeatIcon, Slider, SpeechBubble, TextArea, TextInput, TileChoice, TimePicker, UserIcon, useSound, type GiftShape,
} from "@jiab-ui/react";
import { CampfireColorIcon, CrossColorIcon, PopcornColorIcon, PotColorIcon } from "@jiab-ui/react/icons";
import { wrapNames, wraps, type WrapName } from "@jiab-ui/tokens";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { Art } from "@/components/art";
import { Circle } from "./circle";
import { CODE, firstBox, friends, guest, HOST, ideas, ME, type Animal, type Box, type Middle, type Sticker } from "./night";
import { Gift, Head, Page, Sheet, stickers, Title, type StepProps } from "./parts";

/** 1. The first screen. */
export function Home({ night, send, leave, still }: StepProps & { leave?: ReactNode; still?: boolean }) {
  return (
    <Page className="justify-between gap-0">
      <div className="flex min-h-12 justify-end">{leave}</div>
      <div className="grid justify-items-center text-center">
        <span aria-hidden="true" className="-mb-2 [&>svg]:size-18 moving:animate-pop"><PopcornColorIcon look="sticker" /></span>
        <Title still={still} className="text-[3.5rem] leading-none text-coin [text-shadow:0_4px_0_var(--jiab-main-lip)]">Cozy Party</Title>
        <p className="mt-3 max-w-64 text-lead font-semibold text-balance">Bring a gift, sit down at the fire, and see whose gift you get.</p>
      </div>
      <Circle people={friends.slice(0, 6)} middle={night.room.middle} className="my-auto max-w-80 [@media(max-height:700px)]:max-w-54" />
      <div className="mt-4 grid gap-2.5">
        <Button size="lg" fullWidth onClick={() => send({ type: "host", hosting: true })}>Create a room</Button>
        <Button size="lg" variant="quiet" fullWidth onClick={() => send({ type: "host", hosting: false })}>Join with a code</Button>
      </div>
    </Page>
  );
}

const middles: { value: Middle; label: string; art: ReactNode }[] = [
  { value: "fire", label: "Campfire", art: <CampfireColorIcon /> },
  { value: "corn", label: "Popcorn pot", art: <PotColorIcon /> },
];

/** 2. The host makes a room. */
export function NewRoom({ night: { room }, send }: StepProps) {
  const [tried, setTried] = useState(false);
  const play = useSound();
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (room.name.trim()) return send({ type: "to", place: "invite" });
    setTried(true);
    play("no");
  };
  return (
    <Page>
      <Head title="New room" onBack={() => send({ type: "to", place: "home" })} />
      <form noValidate onSubmit={submit} className="contents">
        <Sheet className="gap-3.5">
          <TextInput labelInside label="Name of the party" value={room.name} max={24} onValueChange={(name) => send({ type: "room", room: { name } })} error={tried && !room.name.trim() && "Give it a name, so friends know it is yours."} />
          <DatePicker popup labelInside min="today" label="Day" value={room.day} onValueChange={(day) => send({ type: "room", room: { day } })} />
          <TimePicker labelInside label="Time" value={room.time} onValueChange={(time) => send({ type: "room", room: { time } })} />
          <Slider buttons label="How many people?" min={8} max={200} step={4} value={room.size} onValueChange={(size) => send({ type: "room", room: { size } })} />
          <TileChoice label="What is in the middle?" columns={2} options={middles} value={room.middle} onValueChange={(middle) => send({ type: "room", room: { middle } })} />
        </Sheet>
        <Button type="submit" size="lg" fullWidth className="mt-auto flex-none">Create the room</Button>
      </form>
    </Page>
  );
}

const faces = (count: number) => friends.slice(0, count).map((f) => ({ name: f.name, color: f.color, art: <Art name={f.animal} eager /> }));
const code = `${CODE.slice(0, 4)}-${CODE.slice(4)}`;
const link = `https://example.com/join/${code}`;

/** 3. The host invites friends. */
export function Invite({ night, send }: StepProps) {
  return (
    <Page>
      <Head title="Invite your friends" onBack={() => send({ type: "to", place: "room" })} />
      <div className="my-auto grid gap-5">
        <SpeechBubble side="below" className="mx-auto" art={<Art name="otter" eager />} from={HOST}>I am already here! Who else is coming?</SpeechBubble>
        <InviteCard label="Room code" code={code} link={link} message={`Come to ${night.room.name}! ${link}`} />
        <Sheet><AvatarGroup people={faces(night.here)} total={night.here}>{night.here === 1 ? "1 friend is here" : `${night.here} friends are here`}</AvatarGroup></Sheet>
      </div>
      <Button size="lg" fullWidth className="flex-none" onClick={() => send({ type: "to", place: "look" })}>Make my character</Button>
    </Page>
  );
}

/** 4. A friend types the code. */
export function Join({ send }: StepProps) {
  const id = useId();
  const [typed, setTyped] = useState("");
  const play = useSound();
  const found = typed === CODE;
  return (
    <Page>
      <Head title="Join a room" onBack={() => send({ type: "to", place: "home" })} />
      <form
        noValidate
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          if (found) return send({ type: "to", place: "look" });
          play("no");
          document.getElementById(id)?.focus();
        }}
      >
        <Sheet>
          <CodeInput id={id} label="Code from your host" value={typed} onValueChange={setTyped} hint={`Just trying? It is ${CODE}.`} success={found && `Found it: the party of ${HOST}.`} error={typed.length === 6 && !found && `No room with that code. Ask ${HOST} for it.`} />
          <Button size="sm" variant="quiet" className="w-fit" onClick={() => setTyped(CODE)}>Fill it in for me</Button>
        </Sheet>
        <SpeechBubble side="below" className="mx-auto my-auto" art={<Art name="otter" eager />}>{found ? "There you are! Come in." : "The code is in my message."}</SpeechBubble>
        <Button type="submit" size="lg" fullWidth className="flex-none">Join the party</Button>
      </form>
    </Page>
  );
}

const animals: { value: Animal; label: string; color: string }[] = [
  { value: "chick", label: "Chick", color: "#f8d179" }, { value: "otter", label: "Otter", color: "#f9bd85" }, { value: "elephant", label: "Elephant", color: "#86c7ed" },
  { value: "kitty", label: "Kitty", color: "#86d2c1" }, { value: "gecko", label: "Gecko", color: "#f9b1bb" }, { value: "duck", label: "Duck", color: "#bdb1ee" },
];

/** 5. Everybody makes a character. */
export function Look({ night: { me, hosting }, send }: StepProps) {
  const id = useId();
  const [tried, setTried] = useState(false);
  const play = useSound();
  const name = me.name.trim();
  const taken = friends.some((f) => f.name.toLowerCase() === name.toLowerCase());
  const error = taken ? `${name} is already here. Try another one.` : tried && !name ? "What do your friends call you?" : undefined;
  return (
    <Page>
      <Head title="Your character" onBack={() => send({ type: "to", place: hosting ? "invite" : "join" })} />
      <form
        noValidate
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          if (name && !taken) return send({ type: "to", place: "wait" });
          setTried(true);
          play("no");
          document.getElementById(id)?.focus();
        }}
      >
        <SpeechBubble className="mx-auto min-h-24" art={<Art key={me.animal} name={me.animal} eager className="moving:animate-pop" />}>{name ? `Hi, I am ${name}!` : "Hi! What is my name?"}</SpeechBubble>
        <Sheet>
          <TextInput id={id} labelInside label="Your name" icon={<UserIcon />} value={me.name} max={12} autoComplete="nickname" onValueChange={(next) => send({ type: "me", me: { name: next } })} error={error} />
          <PictureChoice label="Who are you tonight?" value={me.animal} onValueChange={(animal) => send({ type: "me", me: { animal, color: animals.find((a) => a.value === animal)!.color } })} options={animals.map((a) => ({ ...a, art: <Art name={a.value} eager /> }))} />
        </Sheet>
        <Button type="submit" size="lg" fullWidth className="mt-auto flex-none">Sit down at the fire</Button>
      </form>
    </Page>
  );
}

/** 6. Everybody waits, and wraps a gift. */
export function Wait({ night, send }: StepProps) {
  const people = [guest(night, ME), ...friends.slice(0, night.here)];
  // the last friend who came in is still wrapping
  const wrapped = (night.here < friends.length ? night.here - 1 : night.here) + (night.mine ? 1 : 0);
  return (
    <Page>
      <Head title={night.room.name} onBack={() => send({ type: "to", place: "look" })} />
      <p aria-live="polite" className="text-center text-lead font-semibold text-white">{`${people.length} of ${friends.length + 1} are here, ${wrapped} ${wrapped === 1 ? "gift is" : "gifts are"} ready`}</p>
      <Circle people={people} middle={night.room.middle} className="my-auto" />
      <Sheet className="flex-none grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4">
        <Gift box={night.mine ?? firstBox} className={night.mine ? "w-22" : "w-22 opacity-45 grayscale-60"} />
        <div className="grid justify-items-start gap-2">
          <b className="text-label leading-tight">{night.mine ? "Your gift is ready" : "Your gift is not wrapped yet"}</b>
          {night.mine && <span className="text-body text-ink-soft">Nobody sees your wish until it is opened.</span>}
          <Button size="sm" variant={night.mine ? "quiet" : "primary"} onClick={() => send({ type: "to", place: "wrap" })}>{night.mine ? "Change it" : "Wrap my gift"}</Button>
        </div>
      </Sheet>
      <Button size="lg" fullWidth className="flex-none" disabled={!night.mine} onClick={() => send({ type: "to", place: "draw" })}>{night.hosting ? "Start the gift draw" : "I am ready"}</Button>
    </Page>
  );
}

const shapes: { value: GiftShape; label: string }[] = [{ value: "cube", label: "Cube" }, { value: "wide", label: "Wide" }, { value: "tall", label: "Tall" }, { value: "round", label: "Round" }];
const papers = wrapNames.map((name) => ({ value: name, label: name[0]!.toUpperCase() + name.slice(1), color: wraps[name].face }));
const stickerTiles = [
  { value: "none" as Sticker, label: "None", art: <CrossColorIcon look="plain" /> },
  ...Object.entries(stickers).map(([value, art]) => ({ value: value as Sticker, label: value[0]!.toUpperCase() + value.slice(1), art })),
];
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]!;

/** 7. Wrap a gift, and hide a wish in it. */
export function Wrap({ night, send }: StepProps) {
  const id = useId();
  const [box, setBox] = useState<Box>(night.mine ?? firstBox);
  const [tried, setTried] = useState(false);
  const [idea, setIdea] = useState(0);
  const play = useSound();
  const change = (part: Partial<Box>) => setBox((now) => ({ ...now, ...part }));
  return (
    <Page>
      <Head
        title="Wrap your gift"
        onBack={() => send({ type: "to", place: "wait" })}
        end={<IconButton size="sm" sound="shake" label="Surprise me with a new box" icon={<RepeatIcon />} onClick={() => change({ shape: pick(shapes).value, paper: pick<WrapName>(wrapNames), sticker: pick(stickerTiles).value })} />}
      />
      <form
        noValidate
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          if (box.wish.trim()) return send({ type: "wrapped", box: { ...box, wish: box.wish.trim() } });
          setTried(true);
          play("no");
          document.getElementById(id)?.focus();
        }}
      >
        <Gift key={`${box.shape} ${box.paper} ${box.sticker}`} box={box} className="mx-auto -mt-4 w-34 moving:animate-pop" />
        <Sheet className="gap-3.5">
          <TextArea id={id} labelInside label="Your secret wish" rows={2} max={80} value={box.wish} onValueChange={(wish) => change({ wish })} error={tried && !box.wish.trim() && "Write one kind sentence, or take an idea."} />
          <Button
            size="sm"
            variant="quiet"
            className="-mt-1 w-fit"
            onClick={() => {
              change({ wish: ideas[idea]! });
              setIdea((idea + 1) % ideas.length);
            }}
          >
            Give me an idea
          </Button>
          <TileChoice label="Box" options={shapes.map((s) => ({ ...s, art: <Gift box={{ ...box, shape: s.value, sticker: "none" }} className="w-10" /> }))} value={box.shape} onValueChange={(shape) => change({ shape })} />
          <ColorChoice label="Paper" options={papers} value={box.paper} onValueChange={(paper) => change({ paper })} />
          <TileChoice label="Sticker" rows={1} words="hidden" options={stickerTiles} value={box.sticker} onValueChange={(sticker) => change({ sticker })} />
        </Sheet>
        <Button type="submit" size="lg" fullWidth className="flex-none">Put it by the fire</Button>
      </form>
    </Page>
  );
}

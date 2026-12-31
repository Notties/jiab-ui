"use client";
import { Button, cn, ColorChoice, Confetti, GiftBox, prefersReducedMotion, Slider, Switch } from "@jiab-ui/react";
import { BobaColorIcon, CrownColorIcon, HeadphonesColorIcon, IceCreamColorIcon, MangoColorIcon, MusicColorIcon, PointColorIcon, StarColorIcon, WatermelonColorIcon } from "@jiab-ui/react/icons";
import { wraps, type WrapName } from "@jiab-ui/tokens";
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import { Alive, type FriendName } from "./friend";
import { Clouds, Hills, Moon, NightSky } from "./hills";
import { useLook } from "./look";
import { useWords } from "./speak";

const papers = (["rose", "sunny", "mint", "sky", "grape", "orange"] as const).map((value) => ({ value, color: wraps[value].face }));
type Paper = (typeof papers)[number]["value"];
const prizes = { rose: HeadphonesColorIcon, sunny: WatermelonColorIcon, mint: IceCreamColorIcon, sky: BobaColorIcon, grape: CrownColorIcon, orange: MangoColorIcon } satisfies Partial<Record<WrapName, typeof MangoColorIcon>>;
const english = {
  picture: (friends: number, paper: Paper, open: boolean) => `${friends} friends around ${open ? "an open" : "a"} ${paper} present`,
  colors: { rose: "Rose", sunny: "Sunny", mint: "Mint", sky: "Sky", grape: "Grape", orange: "Orange" } as Record<Paper, string>,
  paper: "Paper",
  friends: "Friends",
  music: "Music",
  dance: "Everybody dances.",
  open: "Open the present",
  wrap: "Wrap it again",
};
const thaiColors: Record<Paper, string> = { rose: "ชมพู", sunny: "เหลือง", mint: "มินต์", sky: "ฟ้า", grape: "ม่วง", orange: "ส้ม" };
const thai: typeof english = {
  picture: (friends, paper, open) => `เพื่อน ${friends} ตัวรอบกล่องของขวัญสี${thaiColors[paper]}${open ? "ที่เปิดแล้ว" : ""}`,
  colors: thaiColors,
  paper: "กระดาษห่อ",
  friends: "จำนวนเพื่อน",
  music: "เปิดเพลง",
  dance: "ทุกตัวจะเต้น",
  open: "เปิดของขวัญ",
  wrap: "ห่อใหม่",
};
/** They stand to the left and to the right of the present in turn. */
const guests: readonly FriendName[] = ["otter", "elephant", "kitty", "gecko", "buffalo", "duck"];

interface Party {
  paper: Paper;
  friends: number;
  dance: boolean;
  open: boolean;
}

/** One thing the hand does: where it goes, and what changes when it presses. */
interface Step {
  at: string;
  /** From 0 to 1 along the slider. */
  along?: number;
  to: Partial<Party>;
  /** How long you get to look at it, in milliseconds. */
  look: number;
}
const most = guests.length;
const round = (paper: Paper, friends: number): Step[] => [
  { at: `input[value="${paper}"]`, to: { paper }, look: 900 },
  { at: "input[type=range]", along: (friends - 1) / (most - 1), to: { friends }, look: 1100 },
  { at: "input[role=switch]", to: { dance: true }, look: 1500 },
  { at: "[data-open]", to: { open: true }, look: 3000 },
  { at: "[data-open]", to: { open: false }, look: 700 },
  { at: "input[role=switch]", to: { dance: false }, look: 700 },
];
const script = [...round("mint", 5), ...round("sunny", 2), ...round("sky", 6), ...round("orange", 3)];

/** Real components that show themselves. A hand presses them until you do. */
export function PlayBoard() {
  const [party, setParty] = useState<Party>({ paper: "rose", friends: 3, dance: false, open: false });
  const change = (part: Partial<Party>) => setParty((now) => ({ ...now, ...part }));
  const { motion } = useLook();
  const say = useWords(english, thai);
  const [seen, setSeen] = useState(false);
  const [over, setOver] = useState(false);
  /** Somebody pressed something. From then on the board is theirs. */
  const [yours, setYours] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLSpanElement>(null);
  const step = useRef(0);
  const showing = seen && motion && !over && !yours;

  useEffect(() => {
    const eye = new IntersectionObserver(([entry]) => setSeen(entry!.isIntersecting), { threshold: 0.45 });
    eye.observe(board.current!);
    return () => eye.disconnect();
  }, []);

  const friends = useEffectEvent(() => party.friends);
  const apply = useEffectEvent(change);
  useEffect(() => {
    if (!showing || prefersReducedMotion()) return;
    let on = true;
    const rest = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
    const finger = hand.current!;
    /** The tip of the finger goes to this place on the board. */
    const place = (x: number, y: number) => (finger.style.translate = `${x}px ${y}px`);
    const squeeze = () => finger.firstElementChild!.animate({ scale: ["1", "0.82", "1"] }, { duration: 260, easing: "ease-out" });
    const run = async () => {
      await rest(700);
      while (on) {
        const { at, along, to, look } = script[step.current % script.length]!;
        const target = board.current?.querySelector<HTMLElement>(at);
        if (!target) return;
        const [ground, box] = [board.current!.getBoundingClientRect(), target.getBoundingClientRect()];
        const [left, top] = [box.x - ground.x, box.y - ground.y + box.height * 0.6];
        const knob = 34;
        const spot = (part: number) => left + knob / 2 + (box.width - knob) * part;
        const from = (friends() - 1) / (most - 1);
        place(along === undefined ? left + (at === "input[role=switch]" ? box.width - 34 : box.width / 2) : spot(from), top);
        finger.dataset.on = "";
        await rest(820);
        if (!on) return;
        squeeze();
        if (along !== undefined) {
          // it holds the knob and takes it along, one friend at a time
          const [start, goal] = [friends(), to.friends!];
          for (let now = start; now !== goal; ) {
            now += goal > now ? 1 : -1;
            place(spot((now - 1) / (most - 1)), top);
            await rest(260);
            if (!on) return;
            apply({ friends: now });
          }
        } else {
          if (at === "[data-open]") target.animate({ translate: ["0 0", "0 4px", "0 0"] }, { duration: 260, easing: "ease-out" });
          await rest(110);
          if (!on) return;
          apply(to);
        }
        step.current++;
        await rest(look);
      }
    };
    void run();
    return () => {
      on = false;
      delete finger.dataset.on;
    };
  }, [showing]);

  const { paper, open, dance } = party;
  const Prize = prizes[paper];
  const line = guests.slice(0, party.friends);
  const crowd = (side: 0 | 1) => line.map((name, i) => ({ name, i })).filter(({ i }) => i % 2 === side);
  const guest = ({ name, i }: { name: FriendName; i: number }) => (
    <span key={name} className="block w-[38%] flex-none origin-bottom moving:animate-pop">
      <span className={cn("block origin-bottom", dance && "moving:animate-dance")} style={{ animationDelay: `${i * -0.21}s` }}><Alive name={name} beat={i} /></span>
    </span>
  );
  return (
    <div
      ref={board}
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onPointerDown={() => setYours(true)}
      onFocus={() => setYours(true)}
      className="surface-panel relative grid raised gap-5 rounded-[1.875rem] p-3 sm:p-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-7"
    >
      <div role="img" aria-label={say.picture(party.friends, paper, open)} className="surface-sky relative min-h-64 overflow-hidden rounded-[1.25rem] sm:min-h-84">
        <NightSky />
        <Moon className="top-6 right-[10%] w-12" />
        <Clouds className="top-7 left-[8%] w-24 opacity-70" />
        <Clouds className="top-14 right-[14%] w-16 opacity-55 night:hidden" />
        <Hills className="h-32" />
        {dance && ["12%", "44%", "80%"].map((left, i) => (
          <span key={left} className="absolute bottom-[46%] hidden moving:block moving:animate-[jiab-float_1.9s_ease-out_infinite_both]" style={{ left, animationDelay: `${i * 0.62}s`, "--drift": `${i * 14 - 14}px` } as CSSProperties}><MusicColorIcon look="sticker" className="size-9" /></span>
        ))}
        <div className="absolute inset-x-3 bottom-5 flex items-end justify-center sm:bottom-7">
          <span className="flex min-w-0 flex-1 flex-row-reverse items-end justify-start *:not-first:-mr-[7%]">{crowd(0).map(guest)}</span>
          <span className="relative z-1 w-[26%] max-w-40 flex-none">
            {open && <span className="absolute inset-x-0 bottom-[70%] z-1 grid justify-items-center"><Prize look="sticker" className="size-[62%] origin-bottom moving:animate-prize" /></span>}
            <GiftBox key={paper} paper={paper} open={open} sticker={<StarColorIcon />} className="w-full moving:animate-pop" />
          </span>
          <span className="flex min-w-0 flex-1 items-end justify-start *:not-first:-ml-[7%]">{crowd(1).map(guest)}</span>
        </div>
        {open && <Confetti sound={yours} pieces={26} />}
      </div>
      <div className="grid content-center gap-4.5 px-2 pt-1 pb-3 sm:px-3 lg:pr-4">
        <ColorChoice label={say.paper} options={papers.map((one) => ({ ...one, label: say.colors[one.value] }))} value={paper} onValueChange={(next) => change({ paper: next, open: false })} />
        <Slider label={say.friends} min={1} max={most} value={party.friends} onValueChange={(next) => change({ friends: next })} />
        <Switch label={say.music} hint={say.dance} checked={dance} onCheckedChange={(on) => change({ dance: on })} />
        <Button data-open="" size="lg" fullWidth sound={open ? "tuck" : "gift"} variant={open ? "quiet" : "primary"} onClick={() => change({ open: !open })}>{open ? say.wrap : say.open}</Button>
      </div>
      <span ref={hand} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 hidden opacity-0 data-on:opacity-100 moving:block moving:transition-[translate,opacity] moving:duration-[700ms,250ms] moving:ease-glide">
        <PointColorIcon look="sticker" className="-mt-1 -ml-7 size-16 origin-top" />
      </span>
    </div>
  );
}

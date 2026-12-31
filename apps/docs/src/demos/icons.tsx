"use client";
import { Banner, Button, Card, CardArt, CardText, CardTitle, cn, ColorChoice, EmptyState, IconButton, Menu, MenuItem, SearchIcon, Tag, TextInput, useToast } from "@jiab-ui/react";
import * as icons from "@jiab-ui/react/icons";
import { colorIconGroups, paints, type ColorIconProps, type Paint } from "@jiab-ui/react/icons";
import { useState, type ReactNode } from "react";
import { Caption } from "@/components/caption";

const {
  BagColorIcon, BasketColorIcon, BellColorIcon, CheckColorIcon, CloudColorIcon, CoinColorIcon, CrownColorIcon, GemColorIcon, GiftColorIcon, HeartColorIcon, HomeColorIcon, KittyColorIcon, MailColorIcon, MangoColorIcon,
  PencilColorIcon, RocketColorIcon, SearchColorIcon, SettingsColorIcon, ShieldColorIcon, StarColorIcon, TrashColorIcon, TrophyColorIcon, TruckColorIcon, UserColorIcon,
} = icons;

type Look = NonNullable<ColorIconProps["look"]>;
const looks: { look: Look; title: string }[] = [{ look: "line", title: "Line" }, { look: "sticker", title: "Sticker" }, { look: "plain", title: "Plain" }];
const colors: { value: Paint | "own"; label: string; color?: string; art?: ReactNode }[] = [
  { value: "own", label: "Its own", art: <StarColorIcon look="plain" /> },
  ...(Object.keys(paints) as Paint[]).map((value) => ({ value, label: value === "main" ? "Theme color" : value[0]!.toUpperCase() + value.slice(1), color: paints[value][0] })),
];
/** "ArrowLeft" reads as "Arrow left". */
const titleOf = (name: string) => name === "Tv" ? "TV" : name.replace(/(?<=[a-z])[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
/** Other words people look for. */
const alsoCalled: Record<string, string> = {
  Settings: "gear options", Bell: "notification alert", Chat: "message talk", Mail: "email letter", Calendar: "date", Clock: "time alarm", User: "person account profile", Users: "people friends team group",
  Pin: "place location", Globe: "world language web", Phone: "mobile", ArrowLeft: "back previous", ArrowRight: "next forward", Refresh: "reload sync again", Download: "save", Link: "url chain", Eye: "view show see",
  Trash: "delete remove bin", Picture: "image photo", Sound: "speaker volume", Pencil: "edit write", Palette: "color theme paint", Shield: "safe security", Bulb: "idea tip light",
  Basket: "cart shop", Store: "shop", Box: "parcel package", Tag: "sale discount price", Cash: "money", Coin: "money", Card: "credit pay", Truck: "delivery shipping",
  Check: "done yes ok", Cross: "close no", Plus: "add new", Minus: "less", Question: "help", Warning: "alert", Heart: "like love favorite", Star: "rating favorite", Trophy: "winner", Bolt: "fast power",
  Copy: "duplicate", Point: "finger here tap", List: "queue order", Broom: "clean clear", Controls: "slider settings", Bug: "problem report", Offline: "no internet wifi",
  GoldBar: "gold prize", Voucher: "gift card coupon", Snacks: "chips food", Tumbler: "bottle cup",
  Popcorn: "cinema snack", Marshmallow: "snack sweet", Pot: "cook hotpot", Campfire: "fire camp warm", Clap: "applause hands", Wave: "hello hi hand", PartyPopper: "confetti celebrate", PartyHat: "birthday", Invite: "invitation letter",
  Door: "enter exit room", Seat: "chair", Curtain: "stage theatre", Wand: "magic random", MysteryBox: "surprise question gift", Shirt: "clothes top", Pants: "clothes trousers bottom", Comb: "hair", Glasses: "eyes",
  Tv: "television screen", Laptop: "computer", Tablet: "screen", Earbuds: "headphones music", Watch: "time clock", Speaker: "music sound", PowerBank: "battery charge",
  Fridge: "refrigerator kitchen", Washer: "washing machine laundry", Microwave: "oven kitchen", RiceCooker: "kitchen", AirFryer: "kitchen", CoffeeMachine: "espresso kitchen", RobotVacuum: "clean", AirPurifier: "air clean", Fan: "wind cool", Blanket: "warm sleep",
  Suitcase: "travel trip luggage", Beach: "sea holiday travel", Motorbike: "scooter", Bicycle: "bike",
  Gamepad: "play", Smile: "happy face", Cake: "birthday", Coffee: "cup tea drink", Boba: "bubble tea drink", Kitty: "cat", Bunny: "rabbit", Puppy: "dog", Chick: "bird", Moon: "night",
};
const iconOf = (name: string) => icons[`${name}ColorIcon` as "HeartColorIcon"];

export function PickerDemo() {
  const [look, setLook] = useState<Look>("line");
  const [tone, setTone] = useState<Paint>();
  const [find, setFind] = useState("");
  const toast = useToast();
  const shown = Object.entries(colorIconGroups)
    .map(([title, names]) => ({ title, names: names.filter((n) => `${n} ${titleOf(n)} ${title} ${alsoCalled[n] ?? ""}`.toLowerCase().includes(find.trim().toLowerCase())) }))
    .filter((g) => g.names.length > 0);
  const copy = async (name: string) => {
    const code = `<${name}ColorIcon${look === "line" ? "" : ` look="${look}"`}${tone ? ` tone="${tone}"` : ""} />`;
    const Icon = iconOf(name);
    try {
      await navigator.clipboard.writeText(code);
      toast.show({ title: `${titleOf(name)} copied`, text: code, art: <Icon look={look} tone={tone} />, sound: "copy", seconds: 3 });
    } catch {
      toast.show({ title: "Could not copy", text: code, tone: "danger" });
    }
  };
  return (
    <>
      <div className="grid items-end gap-x-7 gap-y-5 xl:grid-cols-[minmax(0,1fr)_auto]">
        <TextInput label="Find an icon" placeholder="Heart, gift, cat" type="search" icon={<SearchIcon />} value={find} onValueChange={setFind} />
        <div role="group" aria-label="Look" className="flex flex-wrap items-center gap-2.5">
          {looks.map((l) => <Button key={l.look} variant="quiet" size="sm" sound="pick" aria-pressed={look === l.look} className="aria-pressed:picked aria-pressed:text-accent" onClick={() => setLook(l.look)}>{l.title}</Button>)}
        </div>
        <ColorChoice label="Main color" options={colors} value={tone ?? "own"} onValueChange={(next) => setTone(next === "own" ? undefined : next)} className="xl:col-span-2" />
      </div>
      {shown.map((g) => (
        <div key={g.title}>
          <h3 className="mb-2 text-body font-bold text-ink-soft">{g.title}</h3>
          <ul className="grid w-full grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-2">
            {g.names.map((name) => {
              const Icon = iconOf(name);
              return (
                <li key={name}>
                  <button type="button" onClick={() => copy(name)} className={cn("group grid w-full cursor-pointer justify-items-center gap-1.5 rounded-2xl px-1 pt-3 pb-2.5 text-note font-semibold hover:bg-panel-soft focus-visible:focus-ring moving:gentle", look === "sticker" && "bg-panel-soft hover:bg-panel-deep")}>
                    <Icon look={look} tone={tone} className="size-16 moving:gentle moving:group-hover:-rotate-4 moving:group-hover:scale-112 moving:group-active:scale-95" />
                    <span className="sr-only">Copy </span>{titleOf(name)}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {shown.length === 0 && (
          <EmptyState art={<SearchColorIcon />} title={`No icon called "${find}"`} actions={<Button onClick={() => setFind("")}>Show all</Button>}>Try a simpler word, such as star or shop.</EmptyState>
      )}
    </>
  );
}

export function LooksDemo() {
  return looks.map(({ look }) => (
    <Caption key={look} text={look === "line" ? "line, the default" : look}>
      <span className={cn("flex gap-1.5 rounded-3xl px-4 py-3", look === "sticker" ? "bg-hill-2" : "bg-panel-soft")}>
        <HeartColorIcon look={look} className="size-17" /><GiftColorIcon look={look} className="size-17" /><MangoColorIcon look={look} className="size-17" />
      </span>
    </Caption>
  ));
}

export const TonesDemo = () => (["red", "orange", "gold", "green", "blue", "lilac", "pink"] as const).map((tone) => <HeartColorIcon key={tone} tone={tone} className="size-13" />);

export function ThemeToneDemo() {
  return (
    <>
      <BagColorIcon tone="main" className="size-15" />
      <HomeColorIcon tone="main" className="size-15" />
      <ShieldColorIcon tone="main" className="size-15" />
      <StarColorIcon tone="main" className="size-15" />
    </>
  );
}

export const SizesDemo = () => [24, 32, 48, 72, 112].map((size) => <Caption key={size} text={`${size} px`}><span className="flex items-end gap-2"><BellColorIcon width={size} height={size} /><TrophyColorIcon width={size} height={size} /></span></Caption>);

export function ButtonsDemo() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Button icon={<GiftColorIcon look="sticker" />}>Wrap a gift</Button>
      <Button variant="quiet" icon={<BasketColorIcon />}>Basket</Button>
      <Button variant="confirm" size="sm" icon={<CoinColorIcon />}>Pay 180</Button>
      <IconButton label="Save" pressed={saved} onClick={() => setSaved(!saved)} icon={<HeartColorIcon tone={saved ? "red" : "steel"} />} />
      <IconButton label="Messages" count={3} icon={<MailColorIcon />} />
      <Menu trigger={<IconButton label="Settings" icon={<SettingsColorIcon />} />}>
        <MenuItem icon={<UserColorIcon />}>Profile</MenuItem>
        <MenuItem icon={<PencilColorIcon />}>Rename</MenuItem>
        <MenuItem danger icon={<TrashColorIcon tone="red" />}>Remove</MenuItem>
      </Menu>
      <Tag icon={<CrownColorIcon />} variant="coin">Winner</Tag>
      <Tag icon={<GemColorIcon />}>120 gems</Tag>
      <Tag icon={<CheckColorIcon />}>Paid</Tag>
    </>
  );
}

export function PicturesDemo() {
  return (
    <>
      <Banner title="Your order is on its way" art={<TruckColorIcon />}>It arrives before six.</Banner>
      <div className="grid gap-4 sm:grid-cols-3">
        {([[RocketColorIcon, "Fast", "Sent the same day.", "rare"], [KittyColorIcon, "Friendly", "A person answers.", "coin"], [CloudColorIcon, "Calm", "Change your mind any time.", "special"]] as const).map(([Icon, title, text, color]) => (
          <Card key={title}><CardArt color={color}><Icon look="sticker" /></CardArt><CardTitle>{title}</CardTitle><CardText>{text}</CardText></Card>
        ))}
      </div>
    </>
  );
}

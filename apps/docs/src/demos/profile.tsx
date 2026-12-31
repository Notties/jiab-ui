"use client";
import { AvatarGroup, Button, ButtonLink, Carousel, cn, Drawer, DrawerClose, List, ListRow, LockIcon, NavBar, PenIcon, PictureChoice, Scene, SpeechBubble, StampCard, Tab, Tabs, TabsList, TabsPanel, TextArea, TextInput, useToast, WishCard } from "@jiab-ui/react";
import {
  BeachColorIcon, CakeColorIcon, CampfireColorIcon, ClapColorIcon, CrownColorIcon, FlameColorIcon, FlowerColorIcon, GiftColorIcon, HeartColorIcon, LinkColorIcon, MoonColorIcon,
  PopcornColorIcon, RainbowColorIcon, StarColorIcon, TicketColorIcon,
} from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const brand = <span className="flex items-center gap-2.5"><Art name="egg-whole" className="h-10 w-auto" />Party Nest</span>;

const links = [
  { label: "My party", href: "/screens/dashboard" },
  { label: "My page", href: "/screens/profile" },
  { label: "Prices", href: "/screens/prices" },
];

const looks = [
  { value: "elephant", label: "Elephant", color: "#86c7ed", art: <Art name="elephant" eager /> },
  { value: "otter", label: "Otter", color: "#f9bd85", art: <Art name="otter" /> },
  { value: "kitty", label: "Kitty", color: "#86d2c1", art: <Art name="kitty" /> },
  { value: "duck", label: "Duck", color: "#bdb1ee", art: <Art name="duck" /> },
  { value: "gecko", label: "Gecko", color: "#f8d179", art: <Art name="gecko" /> },
  { value: "buffalo", label: "Buffalo", color: "#f9b1bb", art: <Art name="buffalo" /> },
];

const friends = [
  { name: "Nak", art: <Art name="otter" />, color: "#f9bd85" },
  { name: "Pomelo", art: <Art name="kitty" />, color: "#86d2c1" },
  { name: "Jaew", art: <Art name="duck" />, color: "#bdb1ee" },
  { name: "Tokto", art: <Art name="gecko" />, color: "#f8d179" },
];

const numbers = [["14", "parties"], ["23", "gifts given"], ["21", "gifts got"]];

const parties = [
  { title: "Loy Krathong by the river", text: "November, 18 friends. You got a lantern.", art: <MoonColorIcon /> },
  { title: "Beach day", text: "April, 9 friends. You got a tumbler.", art: <BeachColorIcon /> },
  { title: "Tokto turns 30", text: "February, 24 friends. You won the big prize!", art: <CakeColorIcon /> },
  { title: "Movie night", text: "January, 7 friends. You brought the popcorn.", art: <PopcornColorIcon /> },
];

const wishes = [
  { from: "Nak", text: "Thank you for the yellow socks. I wear them every day.", sticker: <HeartColorIcon look="sticker" /> },
  { from: "น้ำฝน", text: "ขอให้ปีนี้มีแต่เรื่องอร่อย ๆ นะ", sticker: <FlowerColorIcon look="sticker" /> },
  { from: "Jaew", text: "Best cake of the year!", sticker: <StarColorIcon look="sticker" /> },
  { from: "Pomelo", text: "Next time I bring the popcorn.", sticker: <PopcornColorIcon look="sticker" /> },
];

const stickers = [
  { name: "First party", art: <TicketColorIcon look="sticker" /> },
  { name: "Ten gifts", art: <GiftColorIcon look="sticker" /> },
  { name: "Good host", art: <CrownColorIcon look="sticker" /> },
  { name: "Night owl", art: <MoonColorIcon look="sticker" /> },
  { name: "Warm words", art: <HeartColorIcon look="sticker" /> },
  { name: "By the fire", art: <CampfireColorIcon look="sticker" /> },
  { name: "Loudest clap", art: <ClapColorIcon look="sticker" />, todo: "Clap in 3 draws" },
  { name: "On a roll", art: <FlameColorIcon look="sticker" />, todo: "Host 3 months in a row" },
  { name: "All colors", art: <RainbowColorIcon look="sticker" />, todo: "Try all nine themes" },
];

const photos = [
  { text: "Mango cake at Tokto's", art: <Art name="cake" className="w-[46%] max-w-28" /> },
  { text: "The lantern from Jaew", art: <Art name="lantern" className="w-[42%] max-w-26" /> },
  { text: "Coconuts after swimming", art: <Art name="coconut" className="w-[46%] max-w-28" /> },
];

export function Profile() {
  const toast = useToast();
  const [name, setName] = useState("Mali");
  const [about, setAbout] = useState("I wrap everything in yellow paper, and I always bring mango sticky rice.");
  const [look, setLook] = useState("elephant");
  const mine = looks.find((l) => l.value === look)!;
  return (
    <div className="surface-hills min-h-dvh pb-16">
      <Scene flags={mine.color} className="px-3 pt-3 pb-20 sm:px-6 sm:pt-5">
        <NavBar className="mx-auto max-w-6xl" linkAs={DemoLink} brand={brand} links={links} current="/screens/profile" actions={<ButtonLink size="sm" variant="quiet" render={<DemoLink href="/screens/sign-in" />}>Sign out</ButtonLink>} />
        {/* stands on the edge of the panel, and says hello itself */}
        <SpeechBubble
          className="mx-auto mt-20 -mb-20 w-full max-w-6xl items-start! gap-5! sm:gap-7! sm:px-6"
          art={<span key={look} className="block w-32 origin-bottom sm:w-52 moving:animate-arrive *:w-full">{mine.art}</span>}
        >
          <span className="block max-w-md text-lead sm:text-label">{about || "Hello!"}</span>
        </SpeechBubble>
      </Scene>
      <main className="mx-auto max-w-6xl px-3 sm:px-6">
        <section aria-label="About" className="surface-panel relative -mt-2 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 raised rounded-[1.625rem] p-5 sm:px-8 sm:py-6">
          <div>
            <h1 className="text-[2.5rem] leading-tight font-bold wrap-anywhere sm:text-5xl">{name.trim() || "No name yet"}</h1>
            <AvatarGroup className="mt-3" people={friends} total={12}>12 friends</AvatarGroup>
          </div>
          <ul className="flex gap-7 sm:gap-10">
            {numbers.map(([number, what]) => <li key={what} className="text-lead text-ink-soft"><b className="block text-[2.25rem] leading-none text-ink">{number}</b>{what}</li>)}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Drawer
              title="Edit my page"
              trigger={<Button variant="quiet" icon={<PenIcon />} sound={false}>Edit</Button>}
              actions={<DrawerClose variant="primary">Done</DrawerClose>}
            >
              <div className="grid gap-6">
                <PictureChoice label="Who are you?" options={looks} value={look} onValueChange={setLook} />
                <TextInput label="Name" value={name} onValueChange={setName} max={20} autoComplete="nickname" />
                <TextArea label="What do you say?" value={about} onValueChange={setAbout} max={120} rows={3} />
              </div>
            </Drawer>
            <Button variant="quiet" onClick={() => toast.show({ title: "Link copied", text: "partynest.example/mali", art: <LinkColorIcon look="sticker" /> })}>Share</Button>
          </div>
        </section>
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div className="grid grid-cols-1 gap-6">
            <section aria-labelledby="next" className="surface-panel raised rounded-[1.625rem] p-2.5 sm:flex">
              <Scene flags={mine.color} size="picture" className="h-40 flex-none rounded-[1.125rem] sm:h-auto sm:min-h-48 sm:w-64" standing={<><Art name="gift" className="w-[24%]" /><Art name="cake" className="w-[30%]" /></>} />
              <div className="grid flex-1 content-center justify-items-start px-3 pt-4 pb-3 sm:px-6">
                <p className="text-lead font-bold text-accent">Your next party is this Friday</p>
                <h2 id="next" className="mt-0.5 text-[1.75rem] leading-tight font-bold text-balance">New Year Gift Swap</h2>
                <p className="mt-1 text-lead text-ink-soft">Six in the evening, at Nak&apos;s place. You host.</p>
                <ButtonLink className="mt-4" render={<DemoLink href="/screens/dashboard" />}>Open the party</ButtonLink>
              </div>
            </section>
            <Tabs defaultValue="parties">
              <TabsList aria-label="My things">
                <Tab value="parties">Parties</Tab>
                <Tab value="wishes" count={2}>Wishes</Tab>
                <Tab value="stickers">Stickers</Tab>
              </TabsList>
              <TabsPanel value="parties">
                <List>{parties.map((party) => <ListRow key={party.title} size="lg" {...party} />)}</List>
              </TabsPanel>
              <TabsPanel value="wishes">
                <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                  {wishes.map((wish) => <li key={wish.from} className="grid"><WishCard className="max-w-none" from={wish.from} sticker={wish.sticker}>{wish.text}</WishCard></li>)}
                </ul>
              </TabsPanel>
              <TabsPanel value="stickers">
                <ul className="grid grid-cols-2 gap-x-4 gap-y-7 text-center sm:grid-cols-3">
                  {stickers.map(({ name, art, todo }) => (
                    <li key={name} className="grid content-start justify-items-center">
                      <span className={cn("relative *:size-24", todo && "*:first:opacity-35 *:first:grayscale")}>
                        {art}
                        {todo && <LockIcon className="absolute inset-0 m-auto size-9!" />}
                      </span>
                      <b className="mt-1 text-lead">{name}</b>
                      {todo && <span className="text-note text-ink-soft">{todo}</span>}
                    </li>
                  ))}
                </ul>
              </TabsPanel>
            </Tabs>
          </div>
          <aside aria-label="More of me" className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
            <StampCard title="Host card" stamps={7} reward={<Art name="cake" />} note="Three more parties, and the cake is on us." />
            <section aria-labelledby="photos" className="surface-panel raised rounded-[1.625rem] p-5">
              <h2 id="photos" className="mb-3 text-title font-bold">Photos</h2>
              <Carousel label="Photos">
                {photos.map((photo) => (
                  <figure key={photo.text} className="text-center text-lead font-semibold">
                    <Scene size="picture" standing={photo.art} className="mb-2.5 h-48 rounded-[1.125rem]" />
                    <figcaption>{photo.text}</figcaption>
                  </figure>
                ))}
              </Carousel>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}

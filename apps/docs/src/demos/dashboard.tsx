"use client";
import {
  Avatar, BarChart, Button, ButtonLink, Checkbox, Confetti, Countdown, EmptyState, IconButton, Menu, MenuDivider, MenuItem, MoreIcon, NavBar, PieChart, Progress, Scene, Table, Tag, useSound, useToast,
} from "@jiab-ui/react";
import { InviteColorIcon, UsersColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const brand = <span className="flex items-center gap-2.5"><Art name="egg-whole" className="h-10 w-auto" />Party Nest</span>;

const links = [
  { label: "My party", href: "/screens/dashboard" },
  { label: "My page", href: "/screens/profile" },
  { label: "Prices", href: "/screens/prices" },
];

const partyStarts = Date.now() + 3 * 86_400_000 + 5 * 3_600_000;

const friends = [
  { name: "Nak", coming: true, art: <Art name="otter" />, color: "#f9bd85" },
  { name: "Pomelo", coming: true, art: <Art name="kitty" />, color: "#86d2c1" },
  { name: "Jaew", coming: false, art: <Art name="duck" />, color: "#bdb1ee" },
  { name: "Tokto", coming: true, art: <Art name="gecko" />, color: "#f8d179" },
  { name: "Taro", coming: false, art: <Art name="buffalo" />, color: "#f9b1bb" },
  { name: "Som", coming: true, art: <Art name="chick" />, color: "#86c7ed" },
];

const jobs = [
  { name: "Pick the place" },
  { name: "Send the invites" },
  { name: "Order the cake" },
  { name: "Test the lights" },
  { name: "Buy more ribbon", hint: "Three gifts still need it" },
  { name: "Make a playlist", hint: "Tokto wants to dance" },
];

export function Dashboard() {
  const toast = useToast();
  const play = useSound();
  const [guests, setGuests] = useState(friends);
  const [reminded, setReminded] = useState(false);
  const [done, setDone] = useState(jobs.slice(0, 4).map((job) => job.name));
  const coming = guests.filter((guest) => guest.coming).length;
  const waiting = guests.length - coming;
  const left = jobs.length - done.length;

  const say = (name: string, coming: boolean) => {
    if (coming) play("chirp");
    setGuests(guests.map((guest) => (guest.name === name ? { ...guest, coming } : guest)));
  };
  const remove = (name: string) => {
    setGuests(guests.filter((guest) => guest.name !== name));
    toast.show({ title: `${name} is off the list`, action: { label: "Undo", onClick: () => setGuests(guests) } });
  };

  return (
    <div className="surface-hills min-h-dvh pb-16">
      <Scene
        flags
        sun="middle"
        className="px-3 pt-3 pb-38 sm:px-6 sm:pt-5 md:pb-54 lg:pb-60"
        // who comes stands on the hill, and an egg hatches as soon as somebody says yes
        standing={guests.map(({ name, coming, art }) => (
          <span key={name + coming} className={`w-[15%] max-w-28 origin-bottom moving:animate-arrive *:w-full ${coming ? "" : "px-[1.500%]"}`}>{coming ? art : <Art name="egg-whole" />}</span>
        ))}
      >
        <NavBar className="mx-auto max-w-6xl" linkAs={DemoLink} brand={brand} links={links} current="/screens/dashboard" actions={<ButtonLink size="sm" variant="quiet" render={<DemoLink href="/screens/sign-in" />}>Sign out</ButtonLink>} />
        <div className="mx-auto mt-20 grid max-w-6xl items-center gap-x-10 gap-y-7 px-2 sm:px-4 md:grid-cols-[minmax(0,1fr)_19rem] lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div>
            <h1 className="text-[2.5rem] leading-[1.1] font-bold text-balance sm:text-5xl">New Year Gift Swap</h1>
            <p className="mt-2.5 text-label font-semibold text-pretty sm:text-[1.25rem]">Friday at six, at Nak&apos;s place by the river.</p>
            <div className="mt-5 flex flex-wrap gap-3.5">
              <Button size="lg" onClick={() => toast.show({ title: "Invite copied", text: "Paste it in your group chat.", art: <InviteColorIcon look="sticker" />, sound: "send" })}>Invite friends</Button>
              {waiting > 0 && (
                <Button size="lg" variant="quiet" disabled={reminded} onClick={() => { setReminded(true); toast.show({ title: `${waiting} small ${waiting === 1 ? "nudge" : "nudges"} sent`, art: <Art name="egg-whole" /> }); }}>
                  {reminded ? "Reminded" : `Remind ${waiting} ${waiting === 1 ? "friend" : "friends"}`}
                </Button>
              )}
            </div>
          </div>
          <Countdown to={partyStarts} label="Until the party starts" units={["day", "hour", "minute"]} />
        </div>
      </Scene>
      <main className="relative mx-auto -mt-8 max-w-6xl px-3 sm:px-6 lg:-mt-14">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-1 gap-6">
            <section aria-labelledby="jobs" className="surface-panel relative overflow-hidden raised rounded-[1.625rem] p-5 sm:p-6">
              {left === 0 && <Confetti pieces={30} />}
              <h2 id="jobs" className="mb-4 text-[1.75rem] leading-tight font-bold">{left === 0 ? "All done. Go and rest!" : left === 1 ? "One thing left to do" : `${["", "", "Two", "Three", "Four", "Five", "Six"][left]} things left to do`}</h2>
              <Progress label="Ready for Friday" value={done.length} max={jobs.length} valueText={`${done.length} of ${jobs.length}`} />
              <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
                {jobs.map(({ name, hint }) => <Checkbox key={name} label={name} hint={!done.includes(name) && hint} checked={done.includes(name)} onCheckedChange={(on) => setDone(on ? [...done, name] : done.filter((d) => d !== name))} />)}
              </div>
            </section>
            <Table
              caption="Guests"
              art={<UsersColorIcon />}
              end={<Tag>{coming} of {guests.length} are coming</Tag>}
              rows={guests}
              rowKey={(guest) => guest.name}
              rowArt={(guest) => <Avatar color={guest.color}>{guest.art}</Avatar>}
              columns={[
                { key: "name", title: "Name", sort: true },
                { key: "coming", title: "Answer", sort: (guest) => (guest.coming ? 1 : 0), cell: (guest) => <Tag variant={guest.coming ? "go" : "coin"}>{guest.coming ? "Coming" : "Waiting"}</Tag> },
                {
                  key: "more",
                  title: "",
                  align: "end",
                  cell: (guest) => (
                    <Menu align="end" trigger={<IconButton size="sm" label={`More for ${guest.name}`} icon={<MoreIcon />} sound={false} />}>
                      <MenuItem onClick={() => say(guest.name, !guest.coming)}>{guest.coming ? "Has not answered" : "Said yes"}</MenuItem>
                      <MenuDivider />
                      <MenuItem danger onClick={() => remove(guest.name)}>Take off the list</MenuItem>
                    </Menu>
                  ),
                },
              ]}
              empty={<EmptyState title="Nobody here yet">Invite a friend, and an egg comes to the hill.</EmptyState>}
            />
          </div>
          <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
            <PieChart title="1,800 baht left" text="You planned to spend 6,000" totalLabel="baht spent" parts={[{ name: "Food", value: 2100 }, { name: "Cake", value: 900 }, { name: "Paper and ribbon", value: 700 }, { name: "Lights", value: 500 }]} />
            <BarChart title="Sticky rice is winning" text="What your friends want to eat" labels={["Sticky rice", "Papaya salad", "Noodles"]} series={[{ name: "Votes", values: [4, 2, 1] }]} />
          </div>
        </div>
      </main>
    </div>
  );
}

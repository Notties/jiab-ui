"use client";
import { Accordion, AccordionItem, ButtonLink, Card, CheckIcon, cn, Footer, MinusIcon, NavBar, Scene, Slider, Switch, Table, Tag } from "@jiab-ui/react";
import { UsersColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";
import { DemoLink } from "@/components/demo-link";

const brand = <span className="flex items-center gap-2.5"><Art name="egg-whole" className="h-10 w-auto" />Party Nest</span>;

const links = [
  { label: "My party", href: "/screens/dashboard" },
  { label: "My page", href: "/screens/profile" },
  { label: "Prices", href: "/screens/prices" },
];

const plans = [
  { name: "Egg", guests: 10, price: 0, text: "One party at a time.", gets: ["Names drawn for you", "Wishes and a guest list", "All nine themes"], who: <Art name="egg-whole" className="w-[24%]" /> },
  { name: "Chick", guests: 50, price: 149, text: "For people who host a lot.", gets: ["Everything in Egg", "As many parties as you like", "Big prizes and a name roller"], who: <><Art name="otter" className="-mr-[1%] w-[24%]" /><Art name="chick" className="z-1 w-[21%]" /><Art name="kitty" className="-ml-[1%] w-[24%]" /></> },
  { name: "Flock", guests: 200, price: 390, text: "For the whole office.", gets: ["Everything in Chick", "Five people can host", "Your own colors and logo"], who: <><Art name="elephant" className="-mr-[2%] w-[23%]" /><Art name="duck" className="-mr-[2%] w-[21%]" /><Art name="chick" className="z-1 w-[18%]" /><Art name="gecko" className="-ml-[2%] w-[21%]" /><Art name="buffalo" className="-ml-[2%] w-[23%]" /></> },
];

const yes = <><CheckIcon className="inline size-6 text-accent" /><span className="sr-only">Yes</span></>;

const no = <><MinusIcon className="inline size-5 text-ink-soft opacity-60" /><span className="sr-only">No</span></>;

const rows = [
  { what: "Guests at a party", egg: "10", chick: "50", flock: "200" },
  { what: "Parties at a time", egg: "1", chick: "Any", flock: "Any" },
  { what: "People who host", egg: "1", chick: "1", flock: "5" },
  { what: "Draw names", egg: yes, chick: yes, flock: yes },
  { what: "Name roller", egg: no, chick: yes, flock: yes },
  { what: "Own colors and logo", egg: no, chick: no, flock: yes },
];

const questions = [
  { title: "Do my guests pay?", text: "No. Only the person who hosts needs a plan. Guests open a link, and that is all." },
  { title: "What if one more friend comes?", text: "Let them in. Two guests over is fine, and we only tell you when it is more than that." },
  { title: "Can I stop whenever I want?", text: "Yes, with one press on your page. Your parties stay, and you go back to Egg." },
  { title: "How does paying by the year work?", text: "You pay for ten months and get twelve. Stop early and you get the months you did not use back." },
];

const baht = (n: number) => n.toLocaleString("en-US");

export function Prices() {
  const [guests, setGuests] = useState(24);
  const [every, setEvery] = useState<"month" | "year">("month");
  const fit = plans.findIndex((plan) => guests <= plan.guests);
  const best = plans[fit]!;
  const aMonth = (price: number) => Math.round(every === "year" ? (price * 10) / 12 : price);
  return (
    <div className="surface-hills min-h-dvh">
      <Scene flags sun="middle" className="px-3 pt-3 pb-60 sm:px-6 lg:pb-71 sm:pt-5">
        <NavBar className="mx-auto max-w-6xl" linkAs={DemoLink} brand={brand} links={links} current="/screens/prices" actions={<ButtonLink size="sm" render={<DemoLink href="/screens/sign-in" />}>Sign in</ButtonLink>} />
        <div className="mx-auto mt-18 grid max-w-6xl items-center gap-x-12 gap-y-6 lg:grid-cols-2">
          <div className="px-2 sm:px-4">
            <h1 className="text-[2.5rem] leading-[1.1] font-bold text-balance sm:text-5xl">How many friends are coming?</h1>
            <p className="mt-3 text-label font-semibold text-pretty sm:text-[1.25rem]">Tell us, and the chick jumps onto the plan that fits. Only the host pays.</p>
          </div>
          <div className="surface-panel grid gap-4 raised rounded-[1.625rem] p-5 sm:p-6">
            <Slider label="Guests" min={2} max={200} step={2} value={guests} onValueChange={setGuests} format={(n) => `${n} guests`} buttons lessLabel="Two guests less" moreLabel="Two guests more" />
            <Switch label="Pay by the year, two months are free" checked={every === "year"} onCheckedChange={(on) => setEvery(on ? "year" : "month")} className="border-t-3 border-panel-soft pt-3" />
            {/* the cards are further down on a phone, so the answer is here too */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t-3 border-panel-soft pt-4 lg:sr-only">
              <p role="status" className="text-lead"><b className="block text-title leading-tight">{best.name} fits {guests} guests</b>{best.price ? `${aMonth(best.price)} baht a month` : "Free for as long as you like"}</p>
              <ButtonLink className="lg:hidden" render={<DemoLink href="/screens/sign-in" />}>Start with {best.name}</ButtonLink>
            </div>
          </div>
        </div>
      </Scene>
      <main className="relative mx-auto -mt-44 max-w-6xl px-3 pb-16 sm:px-6">
        <section aria-label="Plans" className="relative">
          {/* it hops onto the plan that fits */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-full hidden grid-cols-3 gap-6 lg:grid">
            <span className="moving:transition-[translate] moving:duration-600 moving:ease-gentle" style={{ translate: `calc(${fit} * (100% + 1.5rem))` }}>
              <span key={fit} className="block moving:animate-arrive"><Art name="chick" className="mx-auto -mb-2 w-24" /></span>
            </span>
          </span>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-4 lg:gap-6">
            {plans.map((plan, i) => (
              <li key={plan.name}>
                <Card className={cn("h-full p-2.5 pb-6 text-left moving:gentle", i === fit && "border-main! [--lip:var(--jiab-main-lip)]")}>
                  <Scene size="picture" flags={i === 2} standing={plan.who} className="h-34 flex-none rounded-[1.125rem]" />
                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-4">
                    <h2 className="text-[1.75rem] leading-tight font-bold">{plan.name}</h2>
                    {i === fit ? <Tag variant="go" icon={<CheckIcon />}>Fits {guests} guests</Tag> : <Tag>Up to {plan.guests} guests</Tag>}
                  </div>
                  <p className="px-3 text-lead text-ink-soft">{plan.text}</p>
                  <p className="mt-4 flex items-baseline gap-2 px-3 font-semibold">
                    <b key={aMonth(plan.price)} className="text-5xl leading-none tabular-nums moving:animate-pop">{plan.price ? aMonth(plan.price) : "Free"}</b>
                    {plan.price > 0 && "baht a month"}
                  </p>
                  <p className="mt-1.5 px-3 text-body text-ink-soft">{!plan.price ? "For as long as you like" : every === "year" ? `${baht(plan.price * 10)} baht, paid once a year` : "Paid every month"}</p>
                  <ButtonLink size="lg" variant={i === fit ? "primary" : "quiet"} className="mx-3 mt-5 md:max-lg:px-2 md:max-lg:text-lead" render={<DemoLink href="/screens/sign-in" />}>Start with {plan.name}</ButtonLink>
                  <ul className="mt-6 grid gap-2.5 px-3 text-lead">
                    {plan.gets.map((line) => <li key={line} className="flex gap-2.5"><CheckIcon className="mt-0.5 size-5 flex-none text-accent" />{line}</li>)}
                  </ul>
                </Card>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="compare" className="mt-16">
          <h2 id="compare" className="mb-5 text-center text-[2rem] leading-tight font-bold text-balance">Side by side</h2>
          <Table
            caption="What you get"
            art={<UsersColorIcon />}
            rows={rows}
            rowKey={(row) => row.what}
            columns={[{ key: "what", title: "Plan" }, { key: "egg", title: "Egg", align: "end" }, { key: "chick", title: "Chick", align: "end" }, { key: "flock", title: "Flock", align: "end" }]}
          />
        </section>
        <section aria-labelledby="questions" className="mx-auto mt-16 max-w-3xl">
          <h2 id="questions" className="mb-5 text-center text-[2rem] leading-tight font-bold text-balance">Good questions</h2>
          <Accordion defaultValue={["Do my guests pay?"]}>
            {questions.map((q) => <AccordionItem key={q.title} value={q.title} title={q.title}>{q.text}</AccordionItem>)}
          </Accordion>
        </section>
      </main>
      <Footer
        className="mx-auto mb-8 max-w-[calc(min(72rem,100%)-1.5rem)]"
        linkAs={DemoLink}
        brand={brand}
        text="A small home for your parties, your guests and their gifts."
        groups={[{ title: "Party Nest", links }, { title: "Help", links: [{ label: "Write to us", href: "/contact" }, { label: "Privacy", href: "/privacy" }] }]}
        end="© 2027 Party Nest"
      />
    </div>
  );
}

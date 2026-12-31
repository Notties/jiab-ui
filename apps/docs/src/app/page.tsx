import { ButtonLink, Card, CardArt, CardNumber, CardText, CardTitle, Footer, List, ListRow } from "@jiab-ui/react";
import { ChickColorIcon, colorIconGroups, HeadphonesColorIcon, LaptopColorIcon, PopcornColorIcon, PointColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { Art } from "@/components/art";
import { Arrivals } from "@/components/arrivals";
import { ContrastSwitch, MovementSwitch } from "@/components/contrast-switch";
import { Friend } from "@/components/friend";
import { GitHubMark } from "@/components/github-mark";
import { Hero } from "@/components/hero";
import { IslandScene } from "@/components/island-scene";
import { PartIcon } from "@/components/part-icon";
import { PlayBoard } from "@/components/play-board";
import { Rest } from "@/components/rest";
import { SiteHeader } from "@/components/site-header";
import { ThemeCards } from "@/components/theme-cards";
import { componentCount, componentGroups, repository } from "@/docs/site";

const iconCount = Object.values(colorIconGroups).flat().length;
const looks = {
  basics: { text: "Buttons, tabs, cards, dialogs and toasts.", art: "mango", color: "rare", pattern: "dots" },
  forms: { text: "Names, codes, dates, guest lists and choices.", art: "gift", color: "go", pattern: "stripes" },
  web: { text: "Nav bars, menus, tables, banners and footers.", art: "coconut", color: "coin", pattern: "waves" },
  party: { text: "Tickets, name rollers and confetti for a draw.", art: "popper", color: "common", pattern: "rays" },
  game: { text: "Hearts, levels, bags, quests and winners.", art: "cup", color: "rare", pattern: "checks" },
  diagrams: { text: "Maps, flows and tables that explain themselves.", art: "tablet", color: "special", pattern: "dots" },
} as const;

const everybody = [
  { title: "Keyboard", text: "No mouse needed.", art: <kbd className="surface-paper key rounded-xl px-2.5 pt-0.5 pb-1 font-jiab text-lead font-bold">Tab</kbd> },
  { title: "Screen reader", text: "You know what is read out.", art: <HeadphonesColorIcon /> },
  { title: "Touch", text: "At least 44 px, for any thumb.", art: <PointColorIcon /> },
];

const examples = [
  { title: "Cozy Party", text: "Wrap a gift, and let the popcorn pick at the campfire.", art: <PopcornColorIcon look="sticker" />, href: "/examples/cozy-party" },
  { title: "Fruit shop", text: "A small shop made of the web pieces.", art: <Art name="mangosteen" />, href: "/examples/fruit-shop" },
  { title: "Gift draw", text: "A party for six, with two big prizes.", art: <Art name="gift" />, href: "/examples/gift-draw" },
  { title: "Ready-made pages", text: "Sign in, prices, a profile and a dashboard.", art: <LaptopColorIcon look="sticker" />, href: "/examples/sign-in" },
];

const wordLink = "rounded-lg font-bold text-accent underline decoration-2 underline-offset-4 focus-visible:focus-ring";

/** They stand on the sand at the bottom of the page. */
const crowd = [["kitty", "w-24 sm:w-32"], ["elephant", "w-24 sm:w-36"], ["chick", "w-20 sm:w-26"], ["buffalo", "w-24 sm:w-36"], ["duck", "w-24 sm:w-31"]] as const;

export default function HomePage() {
  return (
    <>
      <SiteHeader menuAlways />
      <main id="content">
        <Hero title="Jiab UI">
          <p className="mt-4 max-w-[33rem] text-[1.25rem] font-semibold text-pretty sm:text-[1.5rem]">Warm, round React components for websites, small games and parties.</p>
          <div className="mt-7 flex flex-wrap gap-4">
            <ButtonLink size="lg" render={<Link href="/docs" />}>Get started</ButtonLink>
            <ButtonLink size="lg" variant="quiet" render={<Link href="/components" />}>See components</ButtonLink>
          </div>
          <a href={repository} className="group mt-4 flex min-h-11 w-fit items-center gap-2.5 rounded-xl text-lead font-bold underline decoration-2 underline-offset-4 focus-visible:focus-ring">
            <GitHubMark className="size-7 flex-none moving:gentle moving:group-hover:-rotate-6 moving:group-hover:scale-110" />Open source on GitHub, MIT license
          </a>
        </Hero>
        <div className="surface-hills relative overflow-hidden px-4 pt-10 sm:px-6">
          <div className="mx-auto grid max-w-[71.5rem] grid-cols-1 gap-16">
            <section data-live="" aria-labelledby="play">
              <h2 id="play" className="text-[2rem] leading-tight font-bold text-balance">Go on, press something</h2>
              <p className="mt-1 mb-5 text-lead font-semibold">These are the real components, and the party in the picture listens to them.</p>
              <PlayBoard />
            </section>
            <section data-live="" aria-labelledby="inside">
              <h2 id="inside" className="text-[2rem] leading-tight font-bold text-balance">{componentCount} components, {iconCount} color icons</h2>
              <Arrivals as="ul" className="mt-7 grid grid-cols-2 gap-x-4 max-[22rem]:grid-cols-1 gap-y-6 min-[22rem]:max-md:*:last:col-span-2 md:grid-cols-6 md:gap-7 md:*:col-span-2 md:max-[72.5rem]:*:last:col-start-3 min-[72.5rem]:grid-cols-8 min-[72.5rem]:[&>:nth-child(5)]:col-start-2">
                {componentGroups.map((group, i) => (
                  <li key={group.id}>
                    <Card className="h-full">
                      <CardNumber label={`${group.pages.length} components`}>{group.pages.length}</CardNumber>
                      <CardArt color={looks[group.id].color} pattern={looks[group.id].pattern}><Art name={looks[group.id].art} eager className="moving:animate-show" style={{ animationDelay: `${2 + i * 2.6}s` }} /></CardArt>
                      <CardTitle>{group.title}</CardTitle>
                      <CardText className="mb-3.5">{looks[group.id].text}</CardText>
                      <ButtonLink className="mx-auto mt-auto whitespace-nowrap max-sm:px-2.5 max-sm:text-note" render={<Link href={`/components#${group.id}`} />}>Open {group.title}</ButtonLink>
                    </Card>
                  </li>
                ))}
                <li>
                  <Card className="h-full">
                    <CardNumber label={`${iconCount} icons`}>{iconCount}</CardNumber>
                    <CardArt color="special" pattern="stars"><ChickColorIcon look="sticker" className="moving:animate-show" style={{ animationDelay: "15s" }} /></CardArt>
                    <CardTitle>Icons</CardTitle>
                    <CardText className="mb-3.5">Color icons that match the buttons, in three looks.</CardText>
                    <ButtonLink className="mx-auto mt-auto whitespace-nowrap max-sm:px-2.5 max-sm:text-note" render={<Link href="/icons" />}>Open Icons</ButtonLink>
                  </Card>
                </li>
              </Arrivals>
            </section>
            <Arrivals className="grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
              <section aria-labelledby="themes" className="surface-panel raised rounded-[1.875rem] p-5 sm:p-7">
                <h2 id="themes" className="text-[1.75rem] leading-tight font-bold">Nine themes</h2>
                <p className="mt-1.5 mb-5 text-lead text-pretty text-ink-soft">Press one and the whole page follows. In your app it is <Link href="/docs/theming" className={wordLink}>one attribute</Link>.</p>
                <ThemeCards />
              </section>
              <section aria-labelledby="everybody" className="surface-panel flex flex-col raised rounded-[1.875rem] p-5 sm:p-7">
                <h2 id="everybody" className="text-[1.75rem] leading-tight font-bold">Works for everybody</h2>
                <p className="mt-1.5 mb-5 text-lead text-pretty text-ink-soft">Every component page says how. The rules are in <Link href="/docs/accessibility" className={wordLink}>Accessibility</Link>.</p>
                <List className="grow auto-rows-fr">
                  {everybody.map((row) => <ListRow key={row.title} size="lg" {...row} />)}
                </List>
                <div className="mt-5 grid gap-1 border-t-3 border-panel-soft px-1.5 pt-3"><ContrastSwitch /><MovementSwitch /></div>
              </section>
            </Arrivals>
            <section data-live="" aria-labelledby="examples">
              <h2 id="examples" className="text-[2rem] leading-tight font-bold">Real examples</h2>
              <p className="mt-1 text-lead font-semibold">Built from the same pieces. Open one and try it.</p>
              <Arrivals className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <Card className="text-left sm:flex-row sm:items-center sm:gap-6 sm:pb-2">
                  <IslandScene className="h-60 flex-none rounded-[1.125rem] sm:h-full sm:min-h-64 sm:w-[60%]" />
                  <span className="block px-2 py-4 sm:pr-5">
                    <CardTitle className="mt-0 text-[1.5rem]">Party island</CardTitle>
                    <CardText className="text-lead text-pretty">Walk around with up to 150 friends, hunt boxes and open the big prize together.</CardText>
                    <ButtonLink className="mt-4 ml-1.5" render={<Link href="/examples/party-island" />}>Visit the island</ButtonLink>
                  </span>
                </Card>
                <List className="content-between gap-3">
                  {examples.map(({ href, ...row }) => <ListRow key={href} size="lg" {...row} render={<Link href={href} />} />)}
                </List>
              </Arrivals>
            </section>
          </div>
          <div className="relative -mx-4 mt-14 sm:-mx-6">
            <svg aria-hidden="true" className="absolute bottom-0 h-20 w-full sm:h-28" viewBox="0 0 1200 110" preserveAspectRatio="none">
              <path d="M0 52C200 4 420 10 640 40S1040 66 1200 22V110H0z" className="fill-panel-soft" />
              <path d="M0 66C200 18 420 24 640 54S1040 80 1200 36V110H0z" className="fill-panel" />
            </svg>
            <Arrivals data-live="" way="rise" role="group" aria-label="Friends to say hello to" className="relative flex items-end justify-center pb-3 sm:gap-2 sm:pb-6">
              {crowd.map(([name, size], i) => <Friend key={name} name={name} beat={i} className={`${size} ${i > 2 ? "max-[26rem]:hidden" : ""}`} />)}
            </Arrivals>
          </div>
        </div>
        <div className="surface-panel px-4 pt-6 pb-12 sm:px-6">
          <Footer
            flat
            className="mx-auto max-w-[71.5rem]"
            linkAs={Link}
            brand={<span className="flex items-center gap-2"><ChickColorIcon className="size-11" />Jiab UI</span>}
            text={<>Jiab (<span lang="th">เจี๊ยบ</span>) is the sound a chick makes in Thai.</>}
            end={<>Open source, under the <a href={`${repository}/blob/main/LICENSE`} className={wordLink}>MIT license</a>. The code is on <a href={repository} className={wordLink}>GitHub</a>.</>}
            groups={[
              { title: "Docs", icon: <PartIcon id="start" />, links: [{ label: "Installation", href: "/docs/installation" }, { label: "Theming", href: "/docs/theming" }, { label: "Colors", href: "/docs/colors" }] },
              { title: "Library", icon: <PartIcon id="components" />, links: [{ label: "Components", href: "/components" }, { label: "Color icons", href: "/icons" }, { label: "Line icons", href: "/icons/line" }] },
              { title: "Examples", icon: <PartIcon id="examples" />, links: [{ label: "Cozy Party", href: "/examples/cozy-party" }, { label: "Fruit shop", href: "/examples/fruit-shop" }, { label: "Gift draw", href: "/examples/gift-draw" }, { label: "Party island", href: "/examples/party-island" }] },
            ]}
          />
        </div>
        <Rest />
      </main>
    </>
  );
}

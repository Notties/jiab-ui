import { ButtonLink, Card, CardArt, CardNumber, CardText, CardTitle, Footer, List, ListRow } from "@jiab-ui/react";
import { ChickColorIcon, GlobeColorIcon, HeadphonesColorIcon, LaptopColorIcon, PopcornColorIcon, PointColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { Fragment } from "react";
import { Art } from "./art";
import { Arrivals } from "./arrivals";
import { ContrastSwitch, MovementSwitch } from "./contrast-switch";
import { Friend } from "./friend";
import { GitHubMark } from "./github-mark";
import { Hero } from "./hero";
import { IslandScene } from "./island-scene";
import { PartIcon } from "./part-icon";
import { PlayBoard } from "./play-board";
import { Rest } from "./rest";
import { SiteHeader } from "./site-header";
import { ThemeCards } from "./theme-cards";
import { homes, homeSeo, siteAddress } from "@/docs/seo";
import { componentGroups, repository } from "@/docs/site";
import { Facts } from "./facts";
import { homeWords, iconCount } from "./home-words";
import { SpeakThai } from "./speak";

const looks = {
  basics: { art: "mango", color: "rare", pattern: "dots" },
  forms: { art: "gift", color: "go", pattern: "stripes" },
  web: { art: "coconut", color: "coin", pattern: "waves" },
  party: { art: "popper", color: "common", pattern: "rays" },
  game: { art: "cup", color: "rare", pattern: "checks" },
  diagrams: { art: "tablet", color: "special", pattern: "dots" },
} as const;

const everybody = [
  { id: "keyboard", art: <kbd className="surface-paper key rounded-xl px-2.5 pt-0.5 pb-1 font-jiab text-lead font-bold">Tab</kbd> },
  { id: "reader", art: <HeadphonesColorIcon /> },
  { id: "touch", art: <PointColorIcon /> },
] as const;

const examples = [
  { id: "cozyParty", art: <PopcornColorIcon look="sticker" />, href: "/examples/cozy-party" },
  { id: "fruitShop", art: <Art name="mangosteen" />, href: "/examples/fruit-shop" },
  { id: "giftDraw", art: <Art name="gift" />, href: "/examples/gift-draw" },
  { id: "pages", art: <LaptopColorIcon look="sticker" />, href: "/examples/sign-in" },
] as const;

const wordLink = "rounded-lg font-bold text-accent underline decoration-2 underline-offset-4 focus-visible:focus-ring";

/** They stand on the sand at the bottom of the page. */
const crowd = [["kitty", "w-24 sm:w-32"], ["elephant", "w-24 sm:w-36"], ["chick", "w-20 sm:w-26"], ["buffalo", "w-24 sm:w-36"], ["duck", "w-24 sm:w-31"]] as const;

const facts = (lang: "en" | "th") => ({
  "@graph": [
    { "@type": "WebSite", "@id": `${siteAddress}/#site`, name: "Jiab UI", alternateName: "เจี๊ยบ UI", url: siteAddress + homes[lang], description: homeSeo[lang].text, inLanguage: lang },
    { "@type": "SoftwareSourceCode", name: "Jiab UI", description: homeSeo[lang].text, url: siteAddress, codeRepository: repository, license: "https://opensource.org/license/mit", programmingLanguage: "TypeScript", runtimePlatform: "React", image: `${siteAddress}/icon-512.png`, author: { "@type": "Person", name: "Notties", url: "https://github.com/Notties" } },
  ],
});

/** The home page, in English or in Thai. The words are in home-words.tsx. */
export function Home({ lang }: { lang: "en" | "th" }) {
  const say = homeWords[lang];
  const Speak = lang === "th" ? SpeakThai : Fragment;
  return (
    <>
      <SiteHeader menuAlways />
      <Facts data={facts(lang)} />
      <main id="content" lang={lang}>
        <Speak>
          <Hero title="Jiab UI">
            <p className="mt-4 max-w-[33rem] text-[1.25rem] font-semibold text-pretty sm:text-[1.5rem]">{say.lead}</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <ButtonLink size="lg" render={<Link href="/docs" />}>{say.start}</ButtonLink>
              <ButtonLink size="lg" variant="quiet" render={<Link href="/components" />}>{say.see}</ButtonLink>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1">
              <a href={repository} className="group flex min-h-11 w-fit items-center gap-2.5 rounded-xl text-lead font-bold underline decoration-2 underline-offset-4 focus-visible:focus-ring">
                <GitHubMark className="size-7 flex-none moving:gentle moving:group-hover:-rotate-6 moving:group-hover:scale-110" />{say.source}
              </a>
              <Link href={say.other.href} hrefLang={say.other.lang} lang={say.other.lang} className="flex min-h-11 w-fit items-center gap-2 rounded-xl text-lead font-bold underline decoration-2 underline-offset-4 focus-visible:focus-ring"><GlobeColorIcon className="size-7 flex-none" />{say.other.name}</Link>
            </div>
          </Hero>
          <div className="surface-hills relative overflow-hidden px-4 pt-10 sm:px-6">
            <div className="mx-auto grid max-w-[71.5rem] grid-cols-1 gap-16">
              <section data-live="" aria-labelledby="play">
                <h2 id="play" className="text-[2rem] leading-tight font-bold text-balance">{say.play.title}</h2>
                <p className="mt-1 mb-5 text-lead font-semibold">{say.play.text}</p>
                <PlayBoard />
              </section>
              <section data-live="" aria-labelledby="inside">
                <h2 id="inside" className="text-[2rem] leading-tight font-bold text-balance">{say.inside}</h2>
                <Arrivals as="ul" className="mt-7 grid grid-cols-2 gap-x-4 max-[22rem]:grid-cols-1 gap-y-6 min-[22rem]:max-md:*:last:col-span-2 md:grid-cols-6 md:gap-7 md:*:col-span-2 md:max-[72.5rem]:*:last:col-start-3 min-[72.5rem]:grid-cols-8 min-[72.5rem]:[&>:nth-child(5)]:col-start-2">
                  {componentGroups.map((group, i) => (
                    <li key={group.id}>
                      <Card className="h-full">
                        <CardNumber label={say.count(group.pages.length)}>{group.pages.length}</CardNumber>
                        <CardArt color={looks[group.id].color} pattern={looks[group.id].pattern}><Art name={looks[group.id].art} eager className="moving:animate-show" style={{ animationDelay: `${2 + i * 2.6}s` }} /></CardArt>
                        <CardTitle>{say.sets[group.id].title}</CardTitle>
                        <CardText className="mb-3.5">{say.sets[group.id].text}</CardText>
                        <ButtonLink className="mx-auto mt-auto whitespace-nowrap max-sm:px-2.5 max-sm:text-note" render={<Link href={`/components#${group.id}`} />}>{say.open(say.sets[group.id].title)}</ButtonLink>
                      </Card>
                    </li>
                  ))}
                  <li>
                    <Card className="h-full">
                      <CardNumber label={say.countIcons(iconCount)}>{iconCount}</CardNumber>
                      <CardArt color="special" pattern="stars"><ChickColorIcon look="sticker" className="moving:animate-show" style={{ animationDelay: "15s" }} /></CardArt>
                      <CardTitle>{say.icons.title}</CardTitle>
                      <CardText className="mb-3.5">{say.icons.text}</CardText>
                      <ButtonLink className="mx-auto mt-auto whitespace-nowrap max-sm:px-2.5 max-sm:text-note" render={<Link href="/icons" />}>{say.open(say.icons.title)}</ButtonLink>
                    </Card>
                  </li>
                </Arrivals>
              </section>
              <Arrivals className="grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <section aria-labelledby="themes" className="surface-panel raised rounded-[1.875rem] p-5 sm:p-7">
                  <h2 id="themes" className="text-[1.75rem] leading-tight font-bold">{say.themes.title}</h2>
                  <p className="mt-1.5 mb-5 text-lead text-pretty text-ink-soft">{say.themes.text(<Link href="/docs/theming" className={wordLink}>{say.themes.link}</Link>)}</p>
                  <ThemeCards />
                </section>
                <section aria-labelledby="everybody" className="surface-panel flex flex-col raised rounded-[1.875rem] p-5 sm:p-7">
                  <h2 id="everybody" className="text-[1.75rem] leading-tight font-bold">{say.everybody.title}</h2>
                  <p className="mt-1.5 mb-5 text-lead text-pretty text-ink-soft">{say.everybody.text(<Link href="/docs/accessibility" className={wordLink}>{say.everybody.link}</Link>)}</p>
                  <List className="grow auto-rows-fr">
                    {everybody.map(({ id, art }) => <ListRow key={id} size="lg" art={art} {...say.everybody.rows[id]} />)}
                  </List>
                  <div className="mt-5 grid gap-1 border-t-3 border-panel-soft px-1.5 pt-3"><ContrastSwitch /><MovementSwitch /></div>
                </section>
              </Arrivals>
              <section data-live="" aria-labelledby="examples">
                <h2 id="examples" className="text-[2rem] leading-tight font-bold">{say.examples.title}</h2>
                <p className="mt-1 text-lead font-semibold">{say.examples.text}</p>
                <Arrivals className="mt-6 grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                  <Card className="text-left sm:flex-row sm:items-center sm:gap-6 sm:pb-2">
                    <IslandScene className="h-60 flex-none rounded-[1.125rem] sm:h-full sm:min-h-64 sm:w-[60%]" />
                    <span className="block px-2 py-4 sm:pr-5">
                      <CardTitle className="mt-0 text-[1.5rem]">{say.examples.island.title}</CardTitle>
                      <CardText className="text-lead text-pretty">{say.examples.island.text}</CardText>
                      <ButtonLink className="mt-4 ml-1.5" render={<Link href="/examples/party-island" />}>{say.examples.island.visit}</ButtonLink>
                    </span>
                  </Card>
                  <List className="content-between gap-3">
                    {examples.map(({ id, href, art }) => <ListRow key={href} size="lg" art={art} {...say.examples.rows[id]} render={<Link href={href} />} />)}
                  </List>
                </Arrivals>
              </section>
            </div>
            <div className="relative -mx-4 mt-14 sm:-mx-6">
              <svg aria-hidden="true" className="absolute bottom-0 h-20 w-full sm:h-28" viewBox="0 0 1200 110" preserveAspectRatio="none">
                <path d="M0 52C200 4 420 10 640 40S1040 66 1200 22V110H0z" className="fill-panel-soft" />
                <path d="M0 66C200 18 420 24 640 54S1040 80 1200 36V110H0z" className="fill-panel" />
              </svg>
              <Arrivals data-live="" way="rise" role="group" aria-label={say.crowd} className="relative flex items-end justify-center pb-3 sm:gap-2 sm:pb-6">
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
              text={say.footer.name}
              end={<div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2"><span>{say.footer.end((words) => <a href={`${repository}/blob/main/LICENSE`} className={wordLink}>{words}</a>, <a href={repository} className={wordLink}>GitHub</a>)}</span><Link href={say.other.href} hrefLang={say.other.lang} lang={say.other.lang} className={wordLink}>{say.other.name}</Link></div>}
              groups={[
                { title: say.footer.docs, icon: <PartIcon id="start" />, links: [{ label: say.footer.installation, href: "/docs/installation" }, { label: say.footer.theming, href: "/docs/theming" }, { label: say.footer.colors, href: "/docs/colors" }] },
                { title: say.footer.library, icon: <PartIcon id="components" />, links: [{ label: say.footer.components, href: "/components" }, { label: say.footer.colorIcons, href: "/icons" }, { label: say.footer.lineIcons, href: "/icons/line" }] },
                { title: say.footer.examples, icon: <PartIcon id="examples" />, links: [{ label: say.examples.rows.cozyParty.title, href: "/examples/cozy-party" }, { label: say.examples.rows.fruitShop.title, href: "/examples/fruit-shop" }, { label: say.examples.rows.giftDraw.title, href: "/examples/gift-draw" }, { label: say.examples.island.title, href: "/examples/party-island" }] },
              ]}
            />
          </div>
          <Rest />
        </Speak>
      </main>
    </>
  );
}

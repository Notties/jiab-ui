import { Breadcrumbs, ChevronLeftIcon, ChevronRightIcon, cn } from "@jiab-ui/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { siteAddress } from "@/docs/seo";
import { pageAt, type Page } from "@/docs/site";
import { Facts } from "./facts";
import { Hills, NightSky } from "./hills";
import { OnThisPage } from "./on-this-page";

export interface DocSection {
  id: string;
  title: string;
  /** One or two sentences under the heading. */
  text?: ReactNode;
  children: ReactNode;
}

/** One page of the site: where you are, what it is, its sections, and the next page. */
export function Doc({ href, art, wide, intro, sections }: { href: string; art: ReactNode; wide?: boolean; intro?: ReactNode; sections: readonly DocSection[] }) {
  const { page, part, before, after } = pageAt(href);
  const top = part.id === "start" || part.id === "foundations" || part.id === "pages" || part.id === "examples" ? undefined : "/components";
  const way = [{ name: "Jiab UI", href: "/" }, ...(top && href !== "/components" ? [{ name: "Components", href: "/components" }] : []), { name: page.title, href }];
  return (
    <div data-doc="" className={cn("grid grid-cols-1 gap-x-10", !wide && "xl:grid-cols-[minmax(0,1fr)_13rem]")}>
      <Facts data={{ "@type": "BreadcrumbList", itemListElement: way.map(({ name, href }, i) => ({ "@type": "ListItem", position: i + 1, name, item: siteAddress + href })) }} />
      <article className="min-w-0">
        <header className="surface-sky relative isolate overflow-hidden rounded-[1.75rem] key px-5 pt-3 pb-24 [--lip-size:5px] sm:px-8 sm:pt-5 sm:pb-20">
          <NightSky className="-z-1" />
          <Hills className="-z-1 h-28 sm:h-22" />
          {/* on a phone the logo at the top already leads home, so the first one makes room */}
          <Breadcrumbs className="-ml-1.5 max-sm:[&_li:first-child:not(:last-child)]:hidden" linkAs={Link} items={[{ label: "Jiab UI", href: "/" }, ...(page.title === "All components" ? [] : [{ label: part.title, href: top && `${top}#${part.id}` }]), { label: page.title }]} />
          <div className="sm:pr-48">
            <h1 className="mt-3 text-[2.5rem] leading-[1.1] font-bold text-balance sm:text-5xl">{page.title}</h1>
            <p className="mt-2 max-w-[34rem] text-lead font-semibold text-pretty sm:text-[1.25rem]">{page.text}</p>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute right-5 bottom-2 flex h-24 items-end sm:right-8 sm:bottom-4 sm:h-36 [&>*]:h-full [&>*]:w-auto">{art}</div>
        </header>
        {sections.length > 2 && (
          <details className="group mt-6 rounded-2xl bg-panel xl:hidden">
            <summary className="flex min-h-12 cursor-pointer items-center justify-between rounded-2xl px-4 font-bold marker:content-none focus-visible:focus-ring">
              On this page
              <ChevronRightIcon className="size-5 group-open:rotate-90" />
            </summary>
            <ul className="grid px-2 pb-2 sm:grid-cols-2">
              {sections.map((s) => <li key={s.id}><a href={`#${s.id}`} className="flex min-h-11 items-center rounded-xl px-2 font-semibold text-accent underline decoration-2 underline-offset-4 focus-visible:focus-ring [--ring-offset:-2px]">{s.title}</a></li>)}
            </ul>
          </details>
        )}
        {intro && <div className="mt-8 grid grid-cols-1 gap-4 text-lead">{intro}</div>}
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mt-12 scroll-mt-24">
            <h2 id={`${s.id}-title`} className="text-[1.75rem] leading-tight font-bold text-balance">
              <a href={`#${s.id}`} className="rounded-lg underline decoration-transparent decoration-3 underline-offset-4 hover:decoration-current focus-visible:focus-ring moving:gentle">{s.title}</a>
            </h2>
            {s.text && <p className="mt-1.5 max-w-[42rem] text-lead text-pretty text-ink-soft">{s.text}</p>}
            <div className="mt-4.5 grid grid-cols-1 gap-5">{s.children}</div>
          </section>
        ))}
        <nav aria-label="Previous and next page" className="mt-16 grid gap-4 sm:grid-cols-2">
          {before ? <Step page={before} title="Previous" icon={<ChevronLeftIcon />} /> : <span />}
          {after && <Step page={after} title="Next" icon={<ChevronRightIcon />} end />}
        </nav>
      </article>
      {!wide && sections.length > 1 && <aside className="sticky top-25 hidden self-start xl:block"><OnThisPage spots={sections.map(({ id, title }) => ({ id, title }))} /></aside>}
    </div>
  );
}

function Step({ page, title, icon, end }: { page: Page; title: string; icon: ReactNode; end?: boolean }) {
  return (
    <Link href={page.href} prefetch className={cn("surface-panel flex min-h-18 key springy items-center gap-3 rounded-[1.375rem] px-4 py-2.5 focus-visible:focus-ring [&_svg]:size-6 [&_svg]:flex-none moving:[&>svg]:gentle", end ? "flex-row-reverse text-right moving:hover:[&>svg]:translate-x-1.5" : "moving:hover:[&>svg]:-translate-x-1.5")}>
      {icon}
      <span className="min-w-0">
        <span className="block text-note font-semibold text-ink-soft">{title}</span>
        <b className="block text-label">{page.title}</b>
      </span>
    </Link>
  );
}

/** Running text. Lists and links inside it get their look from here. */
export function Prose({ children }: { children: ReactNode }) {
  return (
    <div className="grid max-w-[44rem] grid-cols-1 gap-3.5 text-lead leading-relaxed text-pretty [&_a]:rounded-md [&_a]:font-semibold [&_a]:text-accent [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-4 [&_a:focus-visible]:focus-ring [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-2 [&_ol]:pl-6 [&_ul]:grid [&_ul]:list-disc [&_ul]:gap-2 [&_ul]:pl-6 [&_li]:marker:font-bold [&_li]:marker:text-accent">
      {children}
    </div>
  );
}

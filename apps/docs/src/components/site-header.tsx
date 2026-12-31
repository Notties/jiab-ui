"use client";
import { cn, IconButton, MenuIcon, useSound } from "@jiab-ui/react";
import { BookColorIcon, BoxColorIcon, ChickColorIcon, GamepadColorIcon, SmileColorIcon } from "@jiab-ui/react/icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { lazy, Suspense, useState } from "react";
import { FindPage } from "./find-page";
import { LoadingDot } from "./loading-dot";
import { LightButton, LookMenu } from "./look-menu";
import { useSoon } from "./soon";
import { useMarker } from "@jiab-ui/react/use-marker";

const load = () => import("./all-pages");
const AllPages = lazy(load);

const tabs = [
  { label: "Docs", href: "/docs", under: "/docs", Icon: BookColorIcon },
  { label: "Components", href: "/components", under: "/components", Icon: BoxColorIcon },
  { label: "Icons", href: "/icons", under: "/icons", Icon: SmileColorIcon },
  { label: "Examples", href: "/examples/invite-form", under: "/examples", Icon: GamepadColorIcon },
];

/** On top of every page. `menuAlways` is for pages without the list of pages beside them. */
export function SiteHeader({ menuAlways }: { menuAlways?: boolean }) {
  const here = usePathname();
  /** Undefined until somebody wants it for the first time. */
  const [open, setOpen] = useState<boolean>();
  const play = useSound();
  useSoon(load);
  const active = tabs.find((tab) => here === tab.under || here.startsWith(`${tab.under}/`))?.href;
  const row = useMarker<HTMLUListElement>(active);

  return (
    <header className="sticky top-0 z-30 bg-panel shadow-[0_3px_0_var(--jiab-panel-soft)]">
      <a href="#content" className="absolute top-2 left-4 z-1 flex min-h-12 -translate-y-20 items-center rounded-full bg-ink px-5 font-bold text-paper focus-visible:translate-y-0 focus-visible:focus-ring">Skip to the page</a>
      <div className="mx-auto flex h-17 max-w-[90rem] items-center gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" data-sound="chirp" className="group mr-auto flex min-h-12 items-center gap-2 rounded-2xl pr-2 text-title font-bold whitespace-nowrap focus-visible:focus-ring md:mr-1 xl:mr-4">
          <ChickColorIcon className="size-10 flex-none moving:gentle moving:group-hover:-rotate-6 moving:group-hover:scale-110" />
          <span className="max-[22.5rem]:sr-only">Jiab UI</span>
        </Link>
        <nav aria-label="Main" className="mr-auto hidden md:block">
          <ul ref={row} className="group/row relative flex gap-1">
            {/* one pill for all tabs: it slides to the one you open */}
            <li aria-hidden="true" className="glider rounded-2xl bg-panel-soft contrast-line" />
            {tabs.map(({ label, href, Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  data-sound="tab"
                  aria-current={active === href ? (here === href ? "page" : "true") : undefined}
                  className={cn(
                    "group/tab relative flex min-h-12 items-center gap-2 rounded-2xl px-3 text-lead font-semibold text-ink-soft hover:text-ink focus-visible:focus-ring lg:pr-4 lg:pl-2.5 [--ring-offset:0px] forced-colors:aria-[current]:underline moving:gentle",
                    active === href ? "font-bold text-ink group-not-data-marked/row:bg-panel-soft" : "hover:bg-panel-soft/60 active:bg-panel-soft",
                  )}
                >
                  <Icon className="hidden size-7.5 flex-none lg:block moving:gentle moving:group-hover/tab:-translate-y-0.5 moving:group-hover/tab:-rotate-6 moving:group-hover/tab:scale-112 moving:group-active/tab:scale-90" />
                  {/* the bold word is always measured, so the row does not move when a tab becomes bold */}
                  <span className="grid text-center *:[grid-area:1/1]"><span>{label}</span><span aria-hidden="true" className="invisible font-bold">{label}</span></span>
                  <span className="absolute right-1 bottom-1"><LoadingDot /></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <FindPage tight={menuAlways} />
        <div className="max-sm:hidden"><LightButton /></div>
        <LookMenu />
        <div className={menuAlways ? undefined : "lg:hidden"}>
          <IconButton size="sm" label="All pages" icon={<MenuIcon />} sound={false} aria-haspopup="dialog" aria-expanded={open ?? false} onClick={() => { play("open"); setOpen(true); }} />
          {open !== undefined && <Suspense><AllPages open={open} onOpenChange={setOpen} /></Suspense>}
        </div>
      </div>
    </header>
  );
}

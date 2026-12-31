"use client";
import { ChevronRightIcon, cn } from "@jiab-ui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { parts, type Page, type Part } from "@/docs/site";
import { LoadingDot } from "./loading-dot";
import { PartIcon } from "./part-icon";

const rowStyles =
  "flex items-center gap-2 rounded-2xl border-3 border-transparent font-semibold hover:bg-panel-soft focus-visible:focus-ring [--ring-offset:-2px] aria-[current=page]:picked aria-[current=page]:font-bold forced-colors:not-aria-[current=page]:border-[Canvas] moving:gentle";

/**
 * Every page, in groups that fold. The group you are in is open, and so is every group you opened yourself.
 * The same list sits beside the page and, on small screens, in the menu.
 */
export function SideNav({ large, onGo }: { large?: boolean; onGo?: () => void }) {
  const here = usePathname();
  const nav = useRef<HTMLElement>(null);
  const [last, setLast] = useState(here);
  const [folds, setFolds] = useState<Record<string, boolean>>({});
  if (last !== here) {
    // a group you closed opens again when you go to a page in it
    setLast(here);
    setFolds(Object.fromEntries(Object.entries(folds).filter(([, open]) => open)));
  }

  // keeps the line of this page in view
  useEffect(() => {
    const line = nav.current?.querySelector<HTMLElement>("[aria-current=page]");
    let box = line?.parentElement;
    while (box && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
    if (!line || !box) return;
    const down = line.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (down < 40 || down > box.clientHeight - 80) box.scrollTop += down - box.clientHeight / 2;
  }, [here]);

  const link = (page: Page, part?: Part) => (
    <Link href={page.href} aria-current={page.href === here ? "page" : undefined} onClick={onGo} className={cn(rowStyles, large ? "min-h-12 text-lead" : "min-h-9.5 text-body", part ? "px-1.5" : "px-3")}>
      {part && <PartIcon id={part.id} className={large ? "size-8" : "size-7"} />}
      <span className="flex-1">{page.title}</span>
      <LoadingDot />
    </Link>
  );

  return (
    <nav ref={nav} aria-label="All pages" className={cn("grid gap-1", large ? "pb-2" : "pt-5 pb-6")}>
      {parts.map((part) => {
        if (part.pages.length === 1) return <div key={part.id}>{link(part.pages[0]!, part)}</div>;
        const open = folds[part.id] ?? part.pages.some((page) => page.href === here);
        return (
          <details
            key={part.id}
            open={open}
            onToggle={(event) => {
              const now = event.currentTarget.open;
              if (now !== open) setFolds((old) => ({ ...old, [part.id]: now }));
            }}
            className="fold group/fold"
          >
            <summary className={cn(rowStyles, "cursor-pointer px-1.5 marker:content-none [&::-webkit-details-marker]:hidden", large ? "min-h-13 text-lead" : "min-h-10.5 text-body")}>
              <PartIcon id={part.id} className={cn("flex-none moving:gentle moving:group-open/fold:springing moving:group-open/fold:scale-110", large ? "size-8" : "size-7")} />
              <span className="flex-1 font-bold">{part.title}</span>
              <span className="text-note font-semibold text-ink-soft"><span className="sr-only">, </span>{part.pages.length}<span className="sr-only"> pages</span></span>
              <ChevronRightIcon className="size-5 flex-none text-ink-soft group-open/fold:rotate-90 moving:gentle moving:group-open/fold:springing" />
            </summary>
            <ul aria-label={part.title} className={cn("mb-2 grid gap-0.5 border-l-3 border-panel-soft pt-1 pb-1.5 pl-2", large ? "ml-5" : "ml-4.5")}>
              {part.pages.map((page) => <li key={page.href}>{link(page)}</li>)}
            </ul>
          </details>
        );
      })}
    </nav>
  );
}

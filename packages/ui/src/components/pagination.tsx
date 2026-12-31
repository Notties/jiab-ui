"use client";
import { useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { cn } from "../lib/cn";
import type { LinkProps } from "../lib/link";
import { pageList } from "../lib/pages";
import { useSound } from "../lib/sound";
import { useJump, type Move } from "../lib/use-jump";
import { useMarker } from "../lib/use-marker";
import { pressable, switchedOff } from "./tone";

export interface PaginationProps extends LinkProps {
  /** The page you are on. The first one is 1. */
  page: number;
  /** How many pages there are. */
  total: number;
  /** For pages that change in place. */
  onPageChange?: (page: number) => void;
  /** For real pages. `{page}` becomes the number: "/shop?page={page}". */
  href?: string;
  /** Name of the navigation, for screen readers. */
  label?: string;
  /** Name of the back arrow. */
  previousLabel?: string;
  /** Name of the forward arrow. */
  nextLabel?: string;
  /** Name of one button. @default (n) => `Page ${n}` */
  pageLabel?: (page: number) => string;
  /** What a narrow one shows between the arrows. @default (page, total) => `${page} of ${total}` */
  summary?: (page: number, total: number) => string;
  className?: string;
}

const round = "grid size-12 flex-none place-items-center rounded-full text-lead font-bold [&_svg]:size-6";
/** Numbers lie flat in a tray, and the one white key lies under the page you are on. Without the key the number is one itself. */
const flat = "grid size-11 cursor-pointer place-items-center rounded-full border-3 border-transparent text-lead font-bold select-none [--ring-offset:0px] focus-visible:focus-ring moving:gentle";
const here = "cursor-default text-accent group-not-data-marked/pages:picked";
/** The arrow leans the way it goes. */
const arrow = "moving:[&>svg]:gentle";

/** Another number in the same place comes up where it is, so the key is the only thing that travels. */
const comeUp: Move<unknown> = () => [{ opacity: 0.3 }, { opacity: 1 }];
/** The words of a narrow one take a small step the way you go. */
const step: Move<number> = (now, before) => [{ translate: `${now > before ? 8 : -8}px 0`, opacity: 0 }, { translate: "0 0", opacity: 1 }];

function PageNumber({ page }: { page: number }) {
  return <span ref={useJump<HTMLSpanElement>(page, comeUp, 180)}>{page}</span>;
}

/** A long list in pages. With little room it shows only the arrows and where you are. */
export function Pagination({
  page, total, onPageChange, href, label = "Pages", previousLabel = "Previous page", nextLabel = "Next page",
  pageLabel = (n) => `Page ${n}`, summary = (n, all) => `${n} of ${all}`, linkAs: Link = "a", className,
}: PaginationProps) {
  const play = useSound();
  const [before, setBefore] = useState(() => pageList(page, total));
  const pages = pageList(page, total, before);
  if (pages.join() !== before.join()) setBefore(pages);
  const marker = useMarker<HTMLDivElement>(`${page} ${total}`);
  const words = useJump<HTMLSpanElement, number>(page, step, 220);
  const go = (to: number, name: string, content: ReactNode, look: string, current = false) => {
    const off = to < 1 || to > total;
    const shared = {
      "data-jiab": "page-button",
      "aria-label": name,
      "aria-current": current ? ("page" as const) : undefined,
      className: look,
    };
    if (href && !off) return <Link href={href.replaceAll("{page}", String(to))} onClick={() => play("page")} {...shared}>{content}</Link>;
    return (
      <button
        type="button"
        // stays focusable, so the last press does not throw the keyboard back to the top of the page
        aria-disabled={off || undefined}
        onClick={() => {
          if (off || current) return;
          play("page");
          onPageChange?.(to);
        }}
        {...shared}
      >
        {content}
      </button>
    );
  };
  const side = (to: number, name: string, icon: ReactNode, lean: string) =>
    go(to, name, icon, cn(round, to < 1 || to > total ? switchedOff : [pressable, "bg-paper text-ink [--lip-size:3px]", arrow, lean]));
  return (
    <nav aria-label={label} className={cn("@container w-full", className)}>
      <div className="flex items-center justify-center gap-2.5">
        {side(page - 1, previousLabel, <ChevronLeftIcon />, "moving:hover:[&>svg]:-translate-x-1")}
        <div ref={marker} className="group/pages relative isolate hidden rounded-full bg-panel-soft p-1 pb-1.75 @lg:block">
          <span aria-hidden="true" className="-z-1 rounded-full border-3 picked glider forced-colors:hidden" />
          {/* a place keeps its button while the number in it changes, so the pointer and the focus stay where they are */}
          <ol className="flex items-center gap-1">
            {pages.map((p, i) =>
              p === "gap" ? (
                <li key={i} aria-hidden="true" className="grid w-11 place-items-center text-lead font-bold text-ink-soft">…</li>
              ) : (
                <li key={i}>{go(p, pageLabel(p), <PageNumber page={p} />, cn(flat, p === page ? here : "text-ink-soft hover:bg-panel-deep hover:text-ink"), p === page)}</li>
              ),
            )}
          </ol>
        </div>
        <span className="grid min-h-11 min-w-28 place-items-center rounded-full bg-panel-soft px-4 text-lead font-bold @lg:hidden"><span ref={words}>{summary(page, total)}</span></span>
        {side(page + 1, nextLabel, <ChevronRightIcon />, "moving:hover:[&>svg]:translate-x-1")}
      </div>
    </nav>
  );
}

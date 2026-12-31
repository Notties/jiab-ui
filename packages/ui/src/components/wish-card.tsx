import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { langOf } from "../lib/lang";

/** One closed line around the whole thing, on a board of 100 by 100 that stretches with the words. */
const outlines = {
  popcorn: "M22 90C10 92 2 80 6 69C-1 60 1 46 9 40C6 25 17 12 30 14C37 3 56 1 64 10C78 5 92 15 91 30C100 38 101 54 94 62C98 76 88 90 76 88C68 98 52 99 46 92C39 98 27 97 22 90z",
  marshmallow: "M6 22C6 6 20 4 50 4C80 4 94 6 94 22V76C94 93 80 96 50 96C20 96 6 93 6 76z",
} as const;

export interface WishCardProps extends Omit<ComponentProps<"figure">, "children"> {
  /** The wish. One or two sentences. */
  children: string;
  /** Who wrote it. */
  from?: ReactNode;
  /** What it is written on. */
  look?: "paper" | "popcorn" | "marshmallow";
  /** A color icon pinned to the top. */
  sticker?: ReactNode;
}

/** Kind words from one person to another. The card grows with them. */
export function WishCard({ children, from, look = "paper", sticker, className, ...props }: WishCardProps) {
  const paper = look === "paper";
  const long = children.length > 60;
  return (
    <figure
      data-jiab="wish-card"
      className={cn("group/wish relative grid w-full max-w-90 content-center text-center text-ink", paper ? "raised rounded-[1.375rem] bg-paper px-5 py-6" : "min-h-60 px-[14%] py-14 text-dark forced-colors:border-0", sticker && paper && "mt-6 pt-9", className)}
      {...props}
    >
      {!paper && (
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible *:[vector-effect:non-scaling-stroke]">
          <path d={outlines[look]} fill="#ecc9a0" stroke="var(--jiab-dark)" strokeWidth={10} strokeLinejoin="round" />
          <path d={outlines[look]} fill="#ecc9a0" />
          <path d={outlines[look]} fill="#fffaf0" transform="translate(1.2 0) scale(.976 .955)" />
          {look === "popcorn" ? (
            <path d="M12 41C16 38 21 39 24 42M65 11C62 14 61 18 63 22M90 62C86 64 82 63 79 60M24 89C23 85 25 81 29 79M9 69C12 66 16 65 19 67" fill="none" stroke="#ecc9a0" strokeWidth={5} strokeLinecap="round" />
          ) : (
            <ellipse cx={50} cy={15} rx={36} ry={7} fill="#fff" />
          )}
        </svg>
      )}
      {sticker && <span aria-hidden="true" className={cn("absolute left-1/2 size-16 -translate-x-1/2 rotate-6 [&>*]:size-full moving:gentle moving:group-hover/wish:scale-116 moving:group-hover/wish:-rotate-8", paper ? "-top-8" : "-top-4")}>{sticker}</span>}
      <blockquote lang={langOf(children)} className={cn("relative font-bold text-balance wrap-anywhere", long ? "text-lead" : "text-title")}>“{children}”</blockquote>
      {from && <figcaption className={cn("relative mt-2 text-body", paper ? "text-ink-soft" : "text-dark/80")}>{from}</figcaption>}
    </figure>
  );
}

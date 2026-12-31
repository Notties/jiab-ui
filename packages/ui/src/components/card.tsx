"use client";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { CheckIcon } from "../icons";
import { cn } from "../lib/cn";
import { useSound } from "../lib/sound";

const cardBase = "relative flex flex-col rounded-[1.625rem] bg-paper p-2 pb-4 text-center text-ink";
// the two cards under a pile fan out when you reach for it
const pileBase =
  "group/card relative before:absolute before:inset-0 before:translate-x-1 before:rotate-5 before:rounded-[1.625rem] before:border-3 before:border-edge before:bg-panel-deep after:absolute after:inset-0 after:-translate-x-1 after:-rotate-4 after:rounded-[1.625rem] after:border-3 after:border-edge after:bg-panel-soft moving:before:transition-[rotate,translate] moving:before:duration-400 moving:before:ease-gentle moving:after:transition-[rotate,translate] moving:after:duration-400 moving:after:ease-gentle moving:hover:before:translate-x-3 moving:hover:before:rotate-9 moving:hover:after:-translate-x-3 moving:hover:after:-rotate-8";

export interface CardProps extends ComponentProps<"article"> {
  /** Shows two more cards underneath. */
  pile?: boolean;
}

/** Holds a picture, a name, a line of text and one action. */
export function Card({ pile, className, children, ...props }: CardProps) {
  const card = (
    <article data-jiab="card" className={cn(cardBase, "raised [--ring:var(--jiab-accent)]", pile ? "z-1" : ["group/card", className])} {...props}>
      {children}
    </article>
  );
  if (!pile) return card;
  return <div className={cn(pileBase, className)}>{card}</div>;
}

export interface CardButtonProps extends Omit<ComponentProps<"button">, "onChange"> {
  /** Whether it is chosen. */
  picked: boolean;
  /** Called when it is pressed. */
  onPickedChange?: (picked: boolean) => void;
}

/** A card that is one big button. Use only phrasing content inside: CardArt, CardTitle and CardText with `as="span"`. */
export function CardButton({ picked, onPickedChange, className, children, onClick, ...props }: CardButtonProps) {
  const play = useSound();
  return (
    <button
      type="button"
      data-jiab="card-button"
      aria-pressed={picked}
      className={cn(
        cardBase,
        "group/card w-full key springy cursor-pointer [--lip-size:5px] focus-visible:focus-ring aria-pressed:picked",
        className,
      )}
      onClick={(event) => {
        play(picked ? "uncheck" : "check");
        onClick?.(event);
        if (!event.defaultPrevented) onPickedChange?.(!picked);
      }}
      {...props}
    >
      {/* the check is stamped on */}
      <span className={cn("absolute -top-3 -right-3 z-1 grid size-10.5 place-items-center rounded-full border-3", picked ? "border-edge bg-main text-on-main moving:springing" : "scale-85 border-outline bg-paper moving:gentle moving:group-hover/card:scale-100")}>
        <CheckIcon className={cn("size-5", picked ? "moving:springing" : "scale-0 -rotate-60 moving:gentle")} />
      </span>
      {children}
    </button>
  );
}

const artColors = { common: "var(--jiab-common)", special: "var(--jiab-special)", rare: "var(--jiab-rare)", coin: "var(--jiab-coin)", go: "var(--jiab-go)", stop: "var(--jiab-stop)" } as const;
export type ArtColor = keyof typeof artColors;

const artPatterns = {
  bands: "art-bands",
  rays: "pattern-rays",
  dots: "pattern-dots",
  stars: "pattern-stars",
  confetti: "pattern-confetti",
  waves: "pattern-waves",
  stripes: "pattern-stripes",
  checks: "pattern-checks",
} as const;
export type ArtPattern = keyof typeof artPatterns;

export interface CardArtProps extends ComponentProps<"span"> {
  /** Background: a rarity, "coin", "go", "stop", or any CSS color. */
  color?: ArtColor | (string & {});
  /** What is drawn behind the picture, in a lighter shade of the color. */
  pattern?: ArtPattern;
}

// under the pointer the picture leans and the light behind it moves along
const alive =
  "moving:transition-[--jiab-light,--jiab-turn] moving:duration-500 moving:ease-out moving:group-hover/card:[--jiab-light:9%] moving:group-hover/card:[--jiab-turn:12deg] moving:*:transition-[rotate,scale] moving:*:duration-400 moving:*:ease-gentle moving:group-hover/card:*:scale-108 moving:group-hover/card:*:-rotate-5 moving:group-active/card:*:scale-95";

/** The picture area, with two bands of light behind the picture, or another pattern. */
export function CardArt({ color = "common", pattern = "bands", className, style, ...props }: CardArtProps) {
  const art = color in artColors ? artColors[color as ArtColor] : color;
  return (
    <span
      className={cn(artPatterns[pattern], "block flex-none bg-(--art) overflow-hidden rounded-[1.125rem] px-4.5 pt-3 pb-2 [&>img]:mx-auto [&>img]:max-w-[150px] [&>img]:w-full color-icon:mx-auto color-icon:h-auto color-icon:w-full color-icon:max-w-[150px]", alive, className)}
      style={{ "--art": art, ...style } as CSSProperties}
      {...props}
    />
  );
}

export interface CardWordsProps {
  /** Which tag to use. A title is a heading, so give it the level that fits the page. */
  as?: "h2" | "h3" | "h4" | "p" | "span";
  className?: string;
  children: ReactNode;
  id?: string;
}

/** The name, right under the picture. */
export function CardTitle({ as: As = "h3", className, ...props }: CardWordsProps) {
  return <As className={cn("mx-1.5 mt-3 block text-label font-bold wrap-anywhere text-balance", className)} {...props} />;
}

/** One or two short lines under the name. */
export function CardText({ as: As = "p", className, ...props }: CardWordsProps) {
  return <As className={cn("mx-1.5 mt-1 block text-body leading-tight text-balance text-ink-soft", className)} {...props} />;
}

export interface CardNumberProps extends ComponentProps<"span"> {
  /** What gets read, such as "Level 7". */
  label: string;
}

/** Cost, level or amount. Always top left. */
export function CardNumber({ label, className, children, ...props }: CardNumberProps) {
  return (
    <span
      className={cn("absolute -top-3 -left-3 z-1 min-w-12 key rounded-full bg-main px-2.5 text-center text-[1.3125rem] leading-10.5 [--lip-size:3px] [--lip:var(--jiab-main-lip)] font-bold text-on-main", className)}
      {...props}
    >
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

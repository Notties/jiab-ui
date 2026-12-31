import { cn } from "../lib/cn";

const tones = {
  paper: ["stroke-lip fill-lip", "fill-paper"],
  main: ["stroke-main-lip fill-main-lip", "fill-main"],
} as const;

/** The tail of a speech bubble, pointing down. The edge and the lip of the bubble go on around it, so it looks cut from one piece. */
export function Tail({ tone = "paper", className }: { tone?: keyof typeof tones; className?: string }) {
  const [lip, fill] = tones[tone];
  const shape = { d: "M5 0L13.2 8.2Q15 10 16.8 8.2L25 0Z", strokeWidth: 6, strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 30 18" className={cn("h-4.5 w-7.5", className)} aria-hidden="true">
      <path data-lip="" {...shape} transform="translate(0 4)" className={lip} />
      <path {...shape} className="fill-edge stroke-edge" />
      <path {...shape} className={cn("stroke-none", fill)} />
    </svg>
  );
}

/** Where the tail of a popup goes, for the arrow of Base UI. Only on top does it hang over the lip. */
export const tailSides =
  "data-[side=bottom]:-top-4.5 data-[side=bottom]:rotate-180 data-[side=left]:-right-6 data-[side=left]:-rotate-90 data-[side=right]:-left-6 data-[side=right]:rotate-90 data-[side=top]:-bottom-4.5 not-data-[side=top]:[&_[data-lip]]:hidden";

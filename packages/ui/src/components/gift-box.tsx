"use client";
import { useId, type ComponentProps, type ReactNode } from "react";
import { wraps, type WrapName } from "@jiab-ui/tokens";
import { cn } from "../lib/cn";
import { useSoundWhen } from "../lib/sound";

export type GiftShape = "cube" | "wide" | "tall" | "round";

/** Left, top, width and height of the box, and how tall its lid is. On a board of 200 by 200. */
const shapes: Record<GiftShape, readonly [x: number, y: number, w: number, h: number, lid: number]> = {
  cube: [36, 84, 128, 100, 32],
  wide: [22, 116, 156, 68, 28],
  tall: [54, 70, 92, 114, 28],
  round: [34, 88, 132, 96, 30],
};
/** A ribbon that shows on each paper. */
const ribbons: Record<WrapName, WrapName> = { orange: "cream", rose: "sunny", sunny: "rose", mint: "rose", sky: "sunny", grape: "sunny", cream: "orange", kraft: "rose" };

export interface GiftBoxProps extends Omit<ComponentProps<"span">, "children"> {
  /** The shape of the box. */
  shape?: GiftShape;
  /** The paper around it. */
  paper?: WrapName;
  /** The ribbon and the bow. By default one that shows on the paper. */
  ribbon?: WrapName;
  /** A color icon stuck on the front. */
  sticker?: ReactNode;
  /** Lifts the lid, with the sound of paper. */
  open?: boolean;
  /** Read out. Leave it out when the words next to it say the same. */
  label?: string;
}

/** A wrapped gift: pick a shape, a paper and a sticker. Size it with a class such as `w-24`. */
export function GiftBox({ shape = "cube", paper = "rose", ribbon = ribbons[paper], sticker, open, label, className, ...props }: GiftBoxProps) {
  const id = useId();
  useSoundWhen(open === true, "gift");
  useSoundWhen(open === false, "tuck");
  const [x, y, w, h, lid] = shapes[shape];
  const [face, band] = [wraps[paper], wraps[ribbon]];
  const [right, bottom, over] = [x + w, y + h, 9];
  const strap = w * 0.17;
  const drum = shape === "round";
  // a drum has a curved floor and lid, a box has soft corners
  const body = drum
    ? `M${x} ${y}H${right}V${bottom - 14}Q${right} ${bottom} 100 ${bottom + 4}Q${x} ${bottom} ${x} ${bottom - 14}z`
    : `M${x} ${y}H${right}V${bottom - 13}Q${right} ${bottom} ${right - 13} ${bottom}H${x + 13}Q${x} ${bottom} ${x} ${bottom - 13}z`;
  const [top, l, r] = [y - lid + 10, x - over, right + over];
  const cover = drum
    ? `M${l} ${top + 10}Q${l} ${top - 4} 100 ${top - 4}Q${r} ${top - 4} ${r} ${top + 10}V${top + lid - 8}Q${r} ${top + lid + 4} 100 ${top + lid + 6}Q${l} ${top + lid + 4} ${l} ${top + lid - 8}z`
    : `M${l + 9} ${top}H${r - 9}Q${r} ${top} ${r} ${top + 9}V${top + lid - 9}Q${r} ${top + lid} ${r - 9} ${top + lid}H${l + 9}Q${l} ${top + lid} ${l} ${top + lid - 9}V${top + 9}Q${l} ${top} ${l + 9} ${top}z`;
  const bow = `M100 ${top + 4}C84 ${top + 7} 52 ${top + 2} 53 ${top - 22}C54 ${top - 44} 88 ${top - 38} 100 ${top - 10}C112 ${top - 38} 146 ${top - 44} 147 ${top - 22}C148 ${top + 2} 116 ${top + 7} 100 ${top + 4}z`;
  const line = { fill: "var(--jiab-dark)", stroke: "var(--jiab-dark)", strokeWidth: 13, strokeLinejoin: "round" } as const;
  return (
    <span data-jiab="gift-box" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className={cn("group/gift relative inline-block w-40 flex-none forced-colors:border-0", className)} {...props}>
      <svg viewBox="0 0 200 200" className="block w-full overflow-visible">
        <defs>
          <clipPath id={`${id}b`}><path d={body} /></clipPath>
          <clipPath id={`${id}l`}><path d={cover} /></clipPath>
          <clipPath id={`${id}r`}><path d={bow} /></clipPath>
        </defs>
        <path d={body} {...line} />
        <g clipPath={`url(#${id}b)`}>
          <path d={body} fill={face.face} />
          <rect x={x} y={y} width={w * 0.07} height={h + 6} fill={face.light} />
          <rect x={right - w * 0.16} y={y} width={w * 0.16} height={h + 6} fill={face.shade} opacity={0.35} />
          <rect x={100 - strap / 2} y={y} width={strap} height={h + 6} fill={band.face} />
          <rect x={100 + strap / 4} y={y} width={strap / 4} height={h + 6} fill={band.shade} opacity={0.45} />
          <path d={drum ? `M${x - 6} ${bottom - 16}Q100 ${bottom + 4} ${right + 6} ${bottom - 16}V${bottom + 12}H${x - 6}z` : `M${x} ${bottom - 9}H${right}V${bottom + 9}H${x}z`} fill={face.shade} opacity={0.75} />
          <rect x={x} y={open ? y - 4 : y} width={w} height={open ? 16 : lid * 0.62} fill="var(--jiab-dark)" opacity={open ? 0.9 : 0.2} />
        </g>
        {/* closed, the lid lets you peek when you point at it */}
        <g className={cn("origin-[50%_40%] moving:transition-[translate,rotate]", open ? "-translate-y-[14%] -rotate-13 moving:duration-500 moving:ease-squish" : "moving:duration-400 moving:ease-gentle moving:group-hover/gift:-translate-y-[5%] moving:group-hover/gift:-rotate-5")}>
          <path d={cover} {...line} />
          <path d={bow} {...line} />
          <g clipPath={`url(#${id}l)`}>
            <path d={cover} fill={face.light} />
            <path d={cover} fill={face.face} transform="translate(5 5)" />
            <rect x={100 - strap / 2} y={top - 8} width={strap} height={lid + 18} fill={band.face} />
            <rect x={100 + strap / 4} y={top - 8} width={strap / 4} height={lid + 18} fill={band.shade} opacity={0.45} />
            <path d={drum ? `M${l} ${top + lid - 12}Q100 ${top + lid + 4} ${r} ${top + lid - 12}V${top + lid + 9}H${l}z` : `M${l} ${top + lid - 7}H${r}V${top + lid + 6}H${l}z`} fill={face.shade} opacity={0.75} />
          </g>
          <g clipPath={`url(#${id}r)`}>
            <path d={bow} fill={band.shade} />
            <path d={bow} fill={band.light} transform="translate(0 -6)" />
            <path d={bow} fill={band.face} transform="translate(3 -3)" />
            <ellipse cx={74} cy={top - 17} rx={10} ry={7} fill={band.shade} />
            <ellipse cx={126} cy={top - 17} rx={10} ry={7} fill={band.shade} />
          </g>
          <rect x={88} y={top - 17} width={24} height={24} rx={10} fill={band.shade} stroke="var(--jiab-dark)" strokeWidth={4} />
          <rect x={91} y={top - 14} width={18} height={14} rx={7} fill={band.light} />
        </g>
      </svg>
      {sticker && <span className="absolute left-1/2 grid w-[34%] -translate-1/2 -rotate-6 place-items-center [&>*]:h-auto [&>*]:w-full" style={{ top: `${(y + h * 0.58) / 2}%` }}>{sticker}</span>}
    </span>
  );
}

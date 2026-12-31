import { useId, type SVGProps } from "react";

/** Each color has a face, a light edge, a shaded lip and a deep tone for details. */
export const paints = {
  red: ["#ff5a66", "#ffa3a0", "#d62f50", "#8f1a3d"],
  pink: ["#ff87a8", "#ffc6d5", "#e6557f", "#a52f5d"],
  orange: ["#ff8f3a", "#ffc07a", "#e2621f", "#9a3d14"],
  gold: ["#ffc53d", "#ffe58a", "#f0932a", "#b05a12"],
  green: ["#6ccb58", "#b6ec88", "#3d9f4b", "#1f6a3a"],
  blue: ["#4fb0fa", "#a6dcff", "#2c7fe0", "#1b4fa3"],
  lilac: ["#a58cf8", "#d5c9ff", "#7758dc", "#4a3399"],
  brown: ["#bb7543", "#e2a873", "#8c4c29", "#5b2d19"],
  tan: ["#efb577", "#ffdcae", "#cd8545", "#8e5226"],
  cream: ["#fff6e6", "#ffffff", "#ecc9a0", "#b98a5f"],
  steel: ["#b3c4da", "#e4edf7", "#8296b6", "#4f6184"],
  ice: ["#e6f5ff", "#ffffff", "#a9d3f2", "#5b93bd"],
  /** The main color of the theme. */
  main: [
    "var(--jiab-main, #765dcf)",
    "color-mix(in oklab, var(--jiab-main, #765dcf), #fff 45%)",
    "var(--jiab-main-lip, #574599)",
    "color-mix(in oklab, var(--jiab-main-lip, #574599), #000 35%)",
  ],
} as const satisfies Record<string, readonly [face: string, light: string, shade: string, deep: string]>;

export type Paint = keyof typeof paints;
/** `tone` is the color a person can change. */
type PieceColor = Paint | "tone";
type Fill = PieceColor | `${PieceColor}.${"light" | "shade" | "deep"}` | "white" | "ink";

/** Something drawn on a piece. It never leaves the piece. `w` makes it a line. */
export type Mark = readonly [d: string, fill: Fill, options?: { w?: number; alpha?: number }];

export interface Piece {
  d: string;
  color: PieceColor;
  /** How tall the lip at the bottom is. */
  lip?: number;
  /** How wide the light edge at the top left is. */
  rim?: number;
  /** Sits on another piece, so it gets no outline of its own. */
  inside?: boolean;
  marks?: readonly Mark[];
}

export interface Drawing {
  tone: Paint;
  /** Degrees. A small tilt keeps a row of icons lively. */
  tilt?: number;
  pieces: readonly Piece[];
}

export interface ColorIconProps extends Omit<SVGProps<SVGSVGElement>, "children"> {
  /** Changes the main color of the icon. "main" follows the theme. */
  tone?: Paint;
  /** `line` has the dark outline, `sticker` adds the white edge and lip of a button, `plain` has neither. @default "line" */
  look?: "line" | "sticker" | "plain";
  /** Read out loud. Leave it out when the text next to the icon says the same. */
  label?: string;
}

const INK = "var(--jiab-dark, #2d2240)";
const steps = { light: 1, shade: 2, deep: 3 } as const;

export function ColorIcon({ drawing, tone = drawing.tone, look = "line", label, ...props }: ColorIconProps & { drawing: Drawing }) {
  const id = useId();
  const color = (fill: Fill) => {
    if (fill === "white") return "#fff";
    if (fill === "ink") return INK;
    const [name, step] = fill.split(".") as [PieceColor, keyof typeof steps | undefined];
    return paints[name === "tone" ? tone : name][step ? steps[step] : 0];
  };
  const { pieces, tilt } = drawing;
  const outlined = pieces.map((p, i) => ({ key: i, inside: p.inside })).filter((p) => !p.inside);
  const outline = (width: number, stroke: string, y?: number) => (
    <g fill={stroke} stroke={stroke} strokeWidth={width} strokeLinejoin="round">
      {outlined.map((p) => <use key={p.key} href={`#${id}${p.key}`} y={y} />)}
    </g>
  );
  return (
    <svg data-color-icon="" viewBox={look === "sticker" ? "0 0 100 100" : "5 5 90 90"} width="1em" height="1em" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} {...props}>
      <defs>
        {pieces.map((p, i) => <path key={i} id={`${id}${i}`} d={p.d} fillRule="evenodd" clipRule="evenodd" />)}
        {pieces.map((_, i) => <clipPath key={i} id={`${id}c${i}`}><use href={`#${id}${i}`} clipRule="evenodd" /></clipPath>)}
        {pieces.map((p, i) => <clipPath key={i} id={`${id}f${i}`}><use href={`#${id}${i}`} y={-(p.lip ?? 6)} clipRule="evenodd" /></clipPath>)}
      </defs>
      <g transform={tilt ? `rotate(${tilt} 50 50)` : undefined}>
        {look === "sticker" && outline(17, "var(--jiab-lip, #d0a47d)", 3)}
        {look === "sticker" && outline(17, "#fff")}
        {look !== "plain" && outline(10, INK)}
        {pieces.map((p, i) => {
          const [shape, rim] = [`#${id}${i}`, p.rim ?? 3];
          return (
            <g key={i} clipPath={`url(#${id}c${i})`}>
              <use href={shape} fill={color(`${p.color}.shade`)} />
              <g clipPath={`url(#${id}f${i})`}>
                <use href={shape} fill={color(rim ? `${p.color}.light` : p.color)} />
                {rim > 0 && <use href={shape} x={rim} y={rim} fill={color(p.color)} />}
              </g>
              {p.marks?.map(([d, fill, o], k) =>
                o?.w
                  ? <path key={k} d={d} fill="none" stroke={color(fill)} strokeWidth={o.w} strokeLinecap="round" strokeLinejoin="round" opacity={o.alpha} />
                  : <path key={k} d={d} fill={color(fill)} fillRule="evenodd" opacity={o?.alpha} />,
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export function colorIcon(name: string, drawing: Drawing) {
  function Icon(props: ColorIconProps) {
    return <ColorIcon drawing={drawing} {...props} />;
  }
  Icon.displayName = name;
  return Icon;
}

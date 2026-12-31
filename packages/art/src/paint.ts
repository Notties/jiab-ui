/** Turns pieces into SVG text: a dark outline, a shaded lip, a light edge, and for a sticker a white edge around it all. */
import { paints } from "@jiab-ui/react/icons";

/** `coat` and `mane` are the colors of a friend. They are filled in later, one set for each coat. */
type Ramp = keyof typeof paints | keyof typeof more | "coat" | "mane";
export type Fill = Ramp | `${Ramp}.${"light" | "shade" | "deep"}` | "coat.belly" | "white" | "ink";
/** Something drawn on a piece. It never leaves the piece. `w` makes it a line. */
export type Mark = readonly [d: string, fill: Fill, options?: { w?: number; alpha?: number }];
export interface Piece {
  d: string;
  color: Ramp;
  /** How tall the lip at the bottom is. */
  lip?: number;
  /** How wide the light edge at the top left is. */
  rim?: number;
  /** Sits on another piece, so it gets no outline of its own. */
  inside?: boolean;
  marks?: readonly Mark[];
}

/** Colors the icons do not have. Each is a face, a light edge, a shaded lip and a deep tone. */
const more = {
  plum: ["#a259c4", "#d9a2ee", "#73379a", "#4b1f6b"],
  indigo: ["#6f74f2", "#b3b8ff", "#4a48c9", "#302b8f"],
  teal: ["#43c6bb", "#a5efe0", "#23918f", "#125b62"],
  forest: ["#4fae5c", "#a3dd84", "#2f8052", "#1b5140"],
  night: ["#4a3b73", "#8073b0", "#2d2240", "#1a1329"],
  // calm greens and browns for the scenery, close to the grass
  leaf: ["#8ccb6b", "#abdd86", "#68ad5c", "#4b8a4c"],
  pine: ["#68b07a", "#8ccb95", "#4a9168", "#357355"],
  bark: ["#b88b61", "#d0a87d", "#956a48", "#6f4d34"],
} as const;

/** The dark line and the shadow of a sticker are those of Rice paper, the default theme. */
const INK = "#2d2240";
const LIP = "#d0a47d";
const steps = { light: 1, shade: 2, deep: 3 } as const;

export function colorOf(fill: Fill): string {
  if (fill === "white") return "#ffffff";
  if (fill === "ink") return INK;
  if (fill.startsWith("coat") || fill.startsWith("mane")) return `{${fill}}`;
  const [name, step] = fill.split(".") as [keyof typeof paints | keyof typeof more, keyof typeof steps | undefined];
  const color = { ...paints, ...more }[name][step ? steps[step] : 0];
  // the main color follows the theme on a page, a file has no theme
  return color.startsWith("#") ? color : "#765dcf";
}

export interface Size {
  /** Width of the dark line, counted on both sides of the edge. 0 leaves it out, for scenery. */
  line: number;
  lip: number;
  rim: number;
}
/** The same sizes as the icons, for a board of 100 by 100. */
export const small: Size = { line: 10, lip: 6, rim: 3 };
/** For friends, who stand on a board of 420 by 490. */
export const big: Size = { line: 25, lip: 20, rim: 9 };

export interface Layer {
  pieces: readonly Piece[];
  size: Size;
  transform?: string;
}
const wrap = (inner: string, transform?: string) => (transform ? `<g transform="${transform}">${inner}</g>` : inner);

const outline = ({ pieces }: Layer, width: number, color: string) =>
  !width ? "" : `<g fill="${color}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" fill-rule="evenodd">${pieces.filter((p) => !p.inside).map((p) => `<path d="${p.d}"/>`).join("")}</g>`;

function face(p: Piece, size: Size, id: string) {
  const lip = p.lip ?? size.lip, rim = p.rim ?? size.rim;
  const path = (color: string, move = "") => `<path d="${p.d}" fill="${color}"${move}/>`;
  const marks = (p.marks ?? []).map(([d, fill, o]) => {
    const alpha = o?.alpha === undefined ? "" : ` opacity="${o.alpha}"`;
    return o?.w
      ? `<path d="${d}" fill="none" stroke="${colorOf(fill)}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"${alpha}/>`
      : `<path d="${d}" fill="${colorOf(fill)}"${alpha}/>`;
  });
  const lit = rim ? path(colorOf(`${p.color}.light` as Fill)) + path(colorOf(p.color), ` transform="translate(${rim} ${rim})"`) : path(colorOf(p.color));
  const shaded = lip ? `${path(colorOf(`${p.color}.shade` as Fill))}<clipPath id="${id}f"><path d="${p.d}" clip-rule="evenodd" transform="translate(0 ${-lip})"/></clipPath><g clip-path="url(#${id}f)">${lit}</g>` : lit;
  return `<clipPath id="${id}"><path d="${p.d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})" fill-rule="evenodd">${shaded}${marks.join("")}</g>`;
}

/** One layer with its dark outline. `id` keeps two pictures on one page apart. */
export const paint = (layer: Layer, id: string) =>
  wrap(outline(layer, layer.size.line, INK) + layer.pieces.map((p, i) => face(p, layer.size, `${id}${i}`)).join(""), layer.transform);

/** Layers on top of each other, with one white edge around them. */
export function sticker(layers: readonly Layer[], id: string, edge: number, lip: number) {
  const around = (color: string) => layers.map((l) => wrap(outline(l, l.size.line + edge * 2, color), l.transform)).join("");
  return `<g transform="translate(0 ${lip})">${around(LIP)}</g>${around("#ffffff")}${layers.map((l, i) => paint(l, `${id}${"abcd"[i]}`)).join("")}`;
}

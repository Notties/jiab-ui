/** Fruit, gifts and other things, on a board of 100 by 100. Keep them between 10 and 90, so there is room for the outline. */
import { drawings } from "@jiab-ui/react/drawings";
import { box, heart, petals, poly, ring, round } from "@jiab-ui/react/shapes";
import type { Fill, Mark, Piece } from "./paint";
import { dot, lean, shine, tube, under } from "./tube";

export interface Thing { pieces: readonly Piece[]; tilt?: number }
type Ramp = Piece["color"];

/** A drawing of the icon set, so the picture and the icon are the same. */
function icon(name: keyof typeof drawings, tone?: Ramp): Thing {
  const d = drawings[name] as { tone: Ramp; tilt?: number; pieces: readonly { color: string; marks?: readonly (readonly [string, string, object?])[] }[] };
  const swap = (color: string) => color.replace(/^tone/, tone ?? d.tone);
  return {
    tilt: d.tilt,
    pieces: d.pieces.map((p) => ({ ...p, color: swap(p.color), marks: p.marks?.map(([path, fill, o]) => [path, swap(fill), o]) })) as unknown as Piece[],
  };
}

/** A box with a bow. The lid ends in the middle of the board, because on the island it can lift. */
export function present(color: Ramp, ribbon: Ramp): Thing {
  const loop = "M50 29C43 12 24 5 19 14C16 25 33 31 50 29z", other = "M50 29C57 12 76 5 81 14C84 25 67 31 50 29z";
  const base = "M20 42H80L77.500 80Q77 88 69 88H31Q23 88 22.500 80z", lid = box(12, 27, 76, 18, 6);
  return {
    pieces: [
      { d: loop, color: ribbon, lip: 3, marks: [[lean(32, 19, 6, 3.4, 24), `${ribbon}.deep` as Fill]] },
      { d: other, color: ribbon, lip: 3, marks: [[lean(68, 19, 6, 3.4, -24), `${ribbon}.deep` as Fill]] },
      { d: base, color, lip: 7, marks: [["M0 40H100V54H0z", `${color}.shade` as Fill], [box(42, 30, 16, 70), ribbon], ["M42 40H58V54H42zM54 54H58V90H54z", `${ribbon}.shade` as Fill], shine("M29.500 63L30.500 74", 4)] },
      { d: lid, color, lip: 5, marks: [[box(41, 20, 18, 30), ribbon], [box(41, 40, 18, 10), `${ribbon}.shade` as Fill], shine("M19 35Q19 32.500 22 32.500H30", 3.5)] },
      { d: round(50, 27, 8, 7), color: ribbon, lip: 3, marks: [dot(47, 24.5, 1.8)] },
    ],
  };
}

const coconut = "M13 44C13 70 28 89 50 89C72 89 87 70 87 44C87 33 13 33 13 44z", rim = round(50, 41, 35, 10.5);
const chili = [
  tube([[66, 34, 11], [74, 50, 10.5], [73, 68, 7.5], [64, 86, 2.5]]),
  tube([[37, 36, 11.5], [40, 54, 11], [32, 72, 8], [14, 87, 2.5]]),
] as const;
const banana = [
  tube([[70, 22, 6], [81, 40, 9.5], [80, 62, 11], [64, 79, 9], [48, 82, 4]]),
  tube([[67, 22, 6], [66, 42, 10.5], [54, 60, 12.5], [32, 67, 9.5], [15, 62, 4]]),
] as const;
const fishBody = "M10 53C14 33 34 25 52 30C64 33 72 42 76 51C70 64 55 76 37 74C22 72 12 64 10 53z";
const jarGlass = "M31 34H69C80 40 87 50 87 64C87 80 78 89 64 89H36C22 89 13 80 13 64C13 50 20 40 31 34z";
/** A small folded paper slip in the jar. */
const paper = (x: number, y: number, degrees: number, color: Ramp) => {
  const a = (degrees * Math.PI) / 180, p = (u: number, v: number) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)] as const;
  const shape = poly([p(-10, -5.5), p(10, -5.5), p(10, 5.5), p(-10, 5.5)], 2.5), [b, c] = [p(0, -5.5), p(0, 5.5)];
  return [under(shape, 4), [shape, color], [`M${b.join(" ")}L${c.join(" ")}`, `${color}.shade` as Fill, { w: 2.4 }]] as const;
};

export const things = {
  mango: icon("Mango"),
  cake: icon("Cake"),
  coin: icon("Coin"),
  cup: icon("Trophy"),
  phone: icon("Phone"),
  headphones: icon("Headphones", "lilac"),
  gift: present("pink", "cream"),
  "gift-numbered": present("blue", "gold"),
  banana: {
    pieces: [
      { d: banana[0], color: "gold", lip: 5, marks: [under(banana[1], 9), [round(45, 82, 6), "brown"], ["M78 34Q84 50 74 66", "gold.shade", { w: 3, alpha: 0.7 }]] },
      { d: banana[1], color: "gold", lip: 5, marks: [[round(12, 61, 6), "brown"], ["M70 40Q66 58 46 68", "gold.shade", { w: 3, alpha: 0.7 }], shine("M58.500 38Q57 47 49 53", 4.5), dot(40, 57.5, 2.4)] },
      { d: poly([[62, 11], [74, 11], [77, 26], [61, 27]], 4), color: "green", lip: 4, rim: 2 },
    ],
  },
  coconut: {
    pieces: [
      { d: coconut, color: "green", lip: 9, marks: [under(rim, 9), shine("M22 60Q25 70 32 77", 5), dot(39, 82, 2.6)] },
      { d: rim, color: "cream", lip: 4, rim: 0, inside: true, marks: [[round(50, 40.5, 27, 6.5), "blue.light"], [round(50, 42.5, 25, 5), "ice"]] },
      { d: tube([[56, 41, 4.5], [63, 22, 4.5], [69, 14, 4.5], [84, 13, 4.5]]), color: "red", lip: 0, rim: 2.5, marks: [["M57 32L66 35M62 20L70 25M74 8V20", "white", { w: 3.5 }]] },
      { d: petals(25, 34, 5, 6.5, 6.8), color: "pink", lip: 3, rim: 2, marks: [[round(25, 34, 4.6), "gold"]] },
    ],
  },
  mangosteen: {
    pieces: [
      { d: "M50 28C73 28 88 40 88 58C88 77 73 88 50 88C27 88 12 77 12 58C12 40 27 28 50 28z", color: "plum", lip: 9, marks: [under("M50 38C34 44 24 38 18 26C32 18 44 22 50 30C56 22 68 18 82 26C76 38 66 44 50 38z", 9), shine("M21 58Q21 49 27 44", 5), dot(23, 67, 2.6)] },
      { d: tube([[50, 28, 4.5], [51, 13, 4.5]]), color: "brown", lip: 0, rim: 2 },
      { d: "M50 38C34 44 24 38 18 26C32 18 44 22 50 30C56 22 68 18 82 26C76 38 66 44 50 38z", color: "green", lip: 4 },
      { d: round(50, 34.5, 10, 7), color: "green", lip: 3, inside: true, marks: [[ring(50, 34, 12, 9), "green.deep", { alpha: 0.35 }]] },
    ],
  },
  chili: {
    pieces: [
      { d: tube([[65, 28, 3.5], [63, 18, 3.5], [58, 12, 3.5]]), color: "green", lip: 0, rim: 2 },
      { d: tube([[36, 28, 3.5], [37, 18, 3.5], [44, 12, 3.5]]), color: "green", lip: 0, rim: 2 },
      { d: chili[0], color: "red", lip: 5, marks: [under(chili[1], 9)] },
      { d: chili[1], color: "red", lip: 5, marks: [shine("M32 48Q33 56 29 63", 4.5), dot(24.5, 70, 2.2)] },
      { d: "M52 36C52 26 59 23 66 23C74 23 81 27 82 36C77 41 73 35 68 39C63 43 57 41 52 36z", color: "green", lip: 4 },
      { d: "M21 38C21 28 29 25 37 25C45 25 52 29 53 38C48 43 43 37 38 41C33 45 26 43 21 38z", color: "green", lip: 4 },
    ],
  },
  "butterfly-pea": {
    pieces: [
      { d: tube([[50, 72, 3.6], [51, 80, 3.6], [47, 87, 3.6]]), color: "green", lip: 0, rim: 2 },
      { d: "M53 82C56 70 67 65 81 67C79 79 67 86 53 82z", color: "green", lip: 4, marks: [["M59 78L72 72", "green.shade", { w: 2.5 }]] },
      { d: "M50 74C27 73 11 57 11 37C11 21 23 11 35 13C42 14 47 17 50 22C53 17 58 14 65 13C77 11 89 21 89 37C89 57 73 73 50 74z", color: "indigo", lip: 7, marks: [
        ["M34 58Q24 48 24 34M42 52Q35 40 36 26M66 58Q76 48 76 34M58 52Q65 40 64 26", "indigo.shade", { w: 2.8, alpha: 0.75 }],
        ["M50 36C60 46 62 58 50 69C38 58 40 46 50 36z", "white", { w: 6 }], ["M50 36C60 46 62 58 50 69C38 58 40 46 50 36z", "gold"], ["M50 45C55 51 55 58 50 64C45 58 45 51 50 45z", "gold.light"], shine("M18.500 40Q18 27 27 20.500", 5), dot(21, 50, 2.4)] },
    ],
  },
  popper: {
    pieces: [
      { d: tube([[52, 40, 3.8], [47, 30, 3.8], [54, 21, 3.8], [50, 12, 3.8]]), color: "pink", lip: 0, rim: 2 },
      { d: tube([[60, 48, 3.8], [71, 45, 3.8], [75, 34, 3.8], [87, 32, 3.8]]), color: "blue", lip: 0, rim: 2 },
      { d: tube([[60, 58, 3.8], [70, 63, 3.8], [79, 57, 3.8], [88, 62, 3.8]]), color: "green", lip: 0, rim: 2 },
      { d: round(69, 19, 5), color: "gold", lip: 2, rim: 2 },
      { d: round(29, 23, 5), color: "blue", lip: 2, rim: 2 },
      { d: round(73, 80, 5), color: "red", lip: 2, rim: 2 },
      { d: "M11 85L27 40L60 73L15 89Q10 90 11 85z", color: "lilac", lip: 5, marks: [["M20 58L42 80L36 90L14 70z", "gold"], shine("M27 52L22 66", 4)] },
      { d: lean(44, 56, 25, 10.5, 45), color: "gold", lip: 0, rim: 2.5, marks: [[lean(45, 55, 18, 5.5, 45), "lilac.deep"]] },
    ],
  },
  goldfish: {
    pieces: [
      { d: "M36 32C40 18 52 12 60 16C64 22 62 30 60 38z", color: "red", lip: 3, marks: [["M46 30L52 21", "red.shade", { w: 3 }]] },
      { d: "M70 50C74 36 83 25 90 28C93 38 87 46 84 52C88 58 93 68 89 77C81 78 74 66 70 52z", color: "red", lip: 5, marks: [["M79 43L86 34M79 60L86 70", "red.shade", { w: 3 }]] },
      { d: fishBody, color: "orange", lip: 8, marks: [["M10 60C24 76 48 78 66 62L60 90H10z", "orange.light", { alpha: 0.55 }], [round(28, 47, 5.2, 6.4), "ink"], [round(26.3, 44.5, 2), "white"], ["M13 57Q18 62 24 59", "ink", { w: 3 }], [round(34, 58, 4.6, 3), "red", { alpha: 0.5 }], under("M46 52C54 48 62 52 64 58C58 66 48 64 44 58z", 5), ["M46 52C54 48 62 52 64 58C58 66 48 64 44 58z", "red"], shine("M27 36Q34 32.500 42 33", 4.5)] },
    ],
  },
  jar: {
    pieces: [
      { d: jarGlass, color: "ice", lip: 0, rim: 0, marks: [
        ...paper(28, 62, -20, "pink"), ...paper(71, 60, 24, "gold"), ...paper(49, 56, -10, "green"), ...paper(39, 70, 24, "lilac"), ...paper(62, 72, -14, "blue"),
        ...paper(24, 80, 12, "orange"), ...paper(47, 83, -8, "pink"), ...paper(73, 83, 10, "green"),
        [jarGlass, "blue.light", { w: 7, alpha: 0.7 }], shine("M21 66Q20 54 27 47", 5.5), dot(34, 42.5, 2.8)] },
      { d: box(26, 24, 48, 15, 5), color: "red", lip: 5 },
      { d: box(29, 11, 42, 14, 6), color: "steel", lip: 5, marks: [shine("M35 17H45", 3.5)] },
      { d: round(50, 32, 8), color: "gold", lip: 3, marks: [dot(47, 29.5, 1.8)] },
    ],
  },
  lantern: {
    pieces: [
      { d: "M37 74H44V85H37zM46.500 74H53.500V87H46.500zM56 74H63V85H56z", color: "pink", lip: 0, rim: 0 },
      { d: tube([[50, 19, 3], [50, 13, 3]]), color: "brown", lip: 0, rim: 0 },
      { d: round(50, 45, 38, 29), color: "red", lip: 9, marks: [["M50 10C36 26 36 68 50 84M50 10C64 26 64 68 50 84", "red.shade", { w: 3 }], ["M26 18C14 34 14 60 26 78M74 18C86 34 86 60 74 78", "red.shade", { w: 3 }], shine("M18.500 46Q20 34 28 28", 5), dot(21, 57, 2.6)] },
      { d: box(31, 14, 38, 11, 5), color: "gold", lip: 4 },
      { d: box(31, 66, 38, 11, 5), color: "gold", lip: 4 },
    ],
  },
  seeds: {
    pieces: [
      { d: "M30 12Q40 16 50 14Q60 16 70 12Q74 12 72 17L64 34H36L28 17Q26 12 30 12z", color: "tan", lip: 0, marks: [["M44 20V34M56 20V34", "tan.shade", { w: 3 }]] },
      { d: "M38 36H62C74 48 84 62 84 76Q84 88 72 88H28Q16 88 16 76C16 62 26 48 38 36z", color: "tan", lip: 8, marks: [["M50 78V62", "forest", { w: 6 }], ["M50 66C38 68 32 62 31 53C42 52 49 57 50 66zM50 64C50 54 57 49 69 50C69 60 62 66 50 64z", "forest"], shine("M25 70Q26 60 33 52", 5)] },
      { d: box(32, 30, 36, 11, 5.5), color: "red", lip: 4 },
    ],
  },
  slip: {
    tilt: -14,
    pieces: [
      { d: box(10, 34, 80, 32, 7), color: "cream", lip: 7, marks: [["M22 45H32M22 53H30M72 45H80M74 53H80", "cream.deep", { w: 3, alpha: 0.6 }]] },
      { d: box(37, 28, 26, 44, 8), color: "pink", lip: 6, marks: [[heart(50, 48, 0.27), "white"], shine("M43 41V36.500Q43 34.500 45 34.500", 3)] },
    ],
  },
  tablet: {
    tilt: -7,
    pieces: [
      { d: box(11, 20, 78, 61, 11), color: "lilac", marks: [[round(83.5, 49, 2.2), "lilac.deep"]] },
      { d: box(19, 28, 60, 42, 5), color: "pink", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V44H0z", "pink.light", { alpha: 0.7 }], [round(61, 43, 8), "cream"], ["M10 62Q30 46 52 58T90 52V90H10z", "lilac"], ["M10 68Q34 58 56 65T90 62V90H10z", "lilac.shade"], [poly([[60, 10], [70, 10], [36, 100], [26, 100]]), "white", { alpha: 0.2 }]] },
    ],
  },
} as const satisfies Record<string, Thing>;

const hand = "M30 52V28a6 6 0 0 1 12 0V20a6 6 0 0 1 12 0V24a6 6 0 0 1 12 0V32a5.500 5.500 0 0 1 11 0V60C77 78 66 88 52 88C38 88 31 80 26 70L17 55a6 6 0 0 1 10 -6z";
const fingers: Mark = ["M42 30V46M54 28V46M66 32V47", "gold.shade", { w: 3.5 }];
/** What people send to each other on the island. */
export const cheers: Record<"heart" | "clap" | "laugh", readonly { pieces: readonly Piece[]; transform?: string }[]> = {
  heart: [icon("Heart")],
  clap: [
    { pieces: [{ d: hand, color: "orange", marks: [["M42 30V46M54 28V46M66 32V47", "orange.shade", { w: 3.5 }]] }], transform: "translate(23 6) rotate(20 50 50) scale(.76)" },
    { pieces: [{ d: hand, color: "gold", marks: [fingers, shine("M34 62Q37 74 46 79", 4)] }], transform: "translate(-1 21) rotate(-14 50 50) scale(.76)" },
    { pieces: [{ d: tube([[25, 16, 2.6], [29, 23, 2.6]]) + tube([[41, 13, 2.6], [41, 20, 2.6]]) + tube([[14, 26, 2.6], [20, 31, 2.6]]), color: "red", lip: 0, rim: 0 }] },
  ],
  laugh: [{ pieces: [{ d: round(50, 50, 37), color: "gold", marks: [
    ["M25 46Q32 35 39 46M61 46Q68 35 75 46", "ink", { w: 6 }], ["M27 55H73Q72 78 50 78Q28 78 27 55z", "ink"], ["M36 74Q50 60 64 74Q58 79 50 79Q42 79 36 74z", "red"], shine("M21 36Q26 25 36 20", 4.5)] }] }],
};

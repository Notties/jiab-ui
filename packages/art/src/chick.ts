/** The chick of the logo and the egg it comes out of, on the board of the friends, so the three fit on top of each other. */
import { poly, round } from "@jiab-ui/react/shapes";
import { eyes } from "./friends";
import type { Mark, Piece } from "./paint";
import { flip, pair, shine, tube, under } from "./tube";

const wing = [[104, 306, 17], [70, 282, 25], [46, 244, 14]] as const;
const wings = [tube(wing), tube(flip(wing, 200))] as const;
const beak = poly([[166, 262], [200, 248], [234, 262], [200, 296]], 11);

export const chick: readonly Piece[] = [
  { d: poly([[200, 150], [162, 106], [188, 111], [201, 86], [214, 111], [240, 106]], 7), color: "gold", lip: 0 },
  {
    d: "M200 126C282 126 326 196 326 284C326 378 282 424 200 424C118 424 74 378 74 284C74 196 118 126 200 126z",
    color: "gold",
    marks: [
      [round(200, 384, 82, 62), "gold.light", { alpha: 0.75 }],
      ...eyes(236, 58, [14, 18], [5, 7, 5.5]),
      [pair(200, 86, 276, 19, 12.5), "red", { alpha: 0.5 }],
      under(beak, 14), shine("M112 214Q122 174 156 156", 13), ...wings.map((d) => under(d, 24)),
    ],
  },
  { d: beak, color: "orange", lip: 11, rim: 6, inside: true },
  ...wings.map((d): Piece => ({ d, color: "gold", lip: 11 })),
];

/** The crack runs from side to side, and both halves share it. */
const crack = [[88, 320], [126, 272], [164, 320], [200, 272], [236, 320], [274, 272], [312, 320]] as const;
const line = (points: readonly (readonly [number, number])[]) => points.map((p) => `L${p.join(" ")}`).join("");
const spots: Mark = [round(136, 176, 20, 24) + round(232, 128, 15, 17) + round(262, 222, 25, 29) + round(168, 246, 12, 14) + round(112, 362, 22, 24) + round(212, 384, 17, 18) + round(296, 352, 20, 24), "lilac"];

export const egg = {
  whole: [{ d: "M200 62C282 62 350 196 350 296C350 386 284 440 200 440C116 440 50 386 50 296C50 196 118 62 200 62z", color: "cream", marks: [spots, shine("M112 190Q126 132 164 104", 13), ["M50 296L88 320L126 272L164 320L186 292", "ink", { w: 9 }]] }],
  top: [{ d: `M50 296C50 196 118 62 200 62C282 62 350 196 350 296${line([...crack].reverse())}z`, color: "cream", lip: 0, marks: [spots, shine("M112 190Q126 132 164 104", 13)] }],
  bottom: [{ d: `M50 296${line(crack)}L350 296C350 386 284 440 200 440C116 440 50 386 50 296z`, color: "cream", marks: [spots] }],
} satisfies Record<string, readonly Piece[]>;

/** What stands on the island. Each has a board of its own, with the foot at the bottom. */
import { box, heart, poly, round, star } from "@jiab-ui/react/shapes";
import type { Piece, Size } from "./paint";
import { present, things, type Thing } from "./things";
import { tube } from "./tube";

export interface Prop { w: number; h: number; pieces: readonly Piece[]; size: Size; /** Drawn below the pieces, without an outline. */ shadow?: string; scale?: number; tilt?: number }

/** Scenery has no dark line. Only what moves or can be picked up has one, so friends stand out from what is behind them. */
const scenery: Size = { line: 0, lip: 14, rim: 0 };
const leaves = "M110 8C142 8 164 28 168 52C200 52 218 76 216 106C214 138 188 156 158 152C146 168 74 168 62 152C32 156 6 138 4 106C2 76 20 52 52 52C56 28 78 8 110 8z";
/** A soft light from the top left. */
const glow = "M100 -10C150 0 158 40 150 58C120 60 104 76 100 98C70 92 44 108 34 132L-20 120V-10z";
const trunk = tube([[108, 140, 17], [110, 200, 15], [112, 252, 20]]);
const tree = (apples: boolean): Prop => {
  const color = apples ? "leaf" : "pine";
  return {
    w: 220, h: 280, size: scenery,
    pieces: [
      { d: tube([[116, 194, 9], [138, 172, 9], [152, 140, 8]]), color: "bark", lip: 0 },
      { d: trunk, color: "bark", lip: 0, marks: [["M80 100H140V176Q110 190 80 176z", "bark.shade"], ["M122 170Q118 220 134 276H150V170z", "bark.shade", { alpha: 0.6 }]] },
      { d: leaves, color, lip: 20, marks: [
        [glow, `${color}.light`, { alpha: 0.55 }], ["M62 108Q72 118 84 110M122 74Q134 84 146 74M130 122Q142 132 154 122", `${color}.shade`, { w: 6, alpha: 0.7 }],
        ...(apples ? [[[[62, 130], [112, 100], [166, 112], [96, 44], [152, 62]].map(([x, y]) => round(x!, y!, 11)).join(""), "red"] as const] : [])] },
    ],
  };
};
/** Things made for a board of 100 are drawn twice as big. */
const thing = (t: Thing, line = 10): Prop => ({ w: 200, h: 200, scale: 2, tilt: t.tilt, pieces: t.pieces, size: { line, lip: 6, rim: 3 } });

const bulbs = Array.from({ length: 11 }, (_, i) => {
  const a = Math.PI * (1 + i / 10);
  return round(280 + Math.cos(a) * 196, 212 + Math.sin(a) * 178, 9);
});

export const props: Record<string, Prop> = {
  tree: tree(false),
  apple: tree(true),
  cone: {
    w: 140, h: 290, size: scenery,
    pieces: [
      { d: box(56, 230, 28, 52, 9), color: "bark", lip: 0, marks: [["M50 230H90V256H50z", "bark.shade"]] },
      { d: poly([[70, 90], [138, 248], [2, 248]], 20), color: "pine", marks: [["M20 180H120V196Q70 212 20 196z", "pine.shade", { alpha: 0.6 }]] },
      { d: poly([[70, 44], [127, 180], [13, 180]], 20), color: "pine", marks: [["M20 110H120V126Q70 140 20 126z", "pine.shade", { alpha: 0.6 }]] },
      { d: poly([[70, 0], [115, 112], [25, 112]], 18), color: "pine", marks: [["M70 -10L20 120H54Q60 60 82 20z", "pine.light", { alpha: 0.55 }]] },
    ],
  },
  bush: {
    w: 160, h: 100, size: scenery,
    pieces: [{ d: "M80 5C107 5 122 20 125 36C146 34 158 48 158 66C158 86 142 96 124 96H36C18 96 2 86 2 66C2 48 14 34 35 36C38 20 53 5 80 5z", color: "pine", marks: [["M80 -10C120 0 116 30 108 40C80 38 66 48 62 62C40 56 24 64 16 80L-20 60V-10z", "pine.light", { alpha: 0.55 }], ["M88 50Q98 60 110 50M56 74Q66 84 78 74", "pine.shade", { w: 6, alpha: 0.7 }]] }],
  },
  stage: {
    w: 560, h: 440, size: scenery, shadow: round(280, 412, 262, 24),
    pieces: [
      { d: "M66 310V216C66 96 160 18 280 18C400 18 494 96 494 216V310z", color: "lilac", lip: 0, rim: 9, marks: [
        ["M130 330V220C130 132 196 78 280 78C364 78 430 132 430 220V330z", "lilac.shade", { w: 16 }],
        ["M130 330V220C130 132 196 78 280 78C364 78 430 132 430 220V330z", "night"],
        [star(214, 150, 17) + star(350, 134, 14) + star(300, 196, 10) + star(236, 226, 9) + star(362, 224, 12), "gold"],
        ["M124 330V220C124 180 140 140 168 114C190 180 178 260 158 330zM436 330V220C436 180 420 140 392 114C370 180 382 260 402 330z", "red"],
        ["M146 330C158 260 160 210 156 150M414 330C402 260 400 210 404 150", "red.shade", { w: 9 }],
        [bulbs.join(""), "lilac.shade", { w: 7 }], [bulbs.join(""), "gold.light"]] },
      { d: "M14 330C14 296 134 278 280 278C426 278 546 296 546 330V358C546 392 426 410 280 410C134 410 14 392 14 358z", color: "tan", lip: 0, rim: 0, marks: [["M14 336C14 366 134 388 280 388C426 388 546 366 546 336V420H14z", "tan.shade"], [round(280, 330, 262, 48), "tan.light"], [round(280, 326, 236, 38), "cream"]] },
    ],
  },
  gifta: thing(present("pink", "cream")),
  giftb: thing(present("blue", "gold")),
  giftc: thing(present("green", "red")),
  giftd: thing(present("lilac", "gold")),
  gifte: thing(present("orange", "cream")),
  giftf: thing(present("teal", "pink")),
  /** The big one on the island. It stands there like a tree, so it has no line. */
  present: thing(present("lilac", "gold"), 0),
  popper: thing(things.popper),
  cake: thing(things.cake),
  photo: {
    w: 380, h: 320, size: scenery, shadow: round(190, 304, 172, 14),
    pieces: [
      { d: box(24, 60, 22, 244, 9), color: "bark", lip: 0 },
      { d: box(334, 60, 22, 244, 9), color: "bark", lip: 0 },
      { d: box(32, 46, 316, 212, 14), color: "pink", marks: [
        [heart(190, 156, 2.1), "red"], [heart(186, 150, 1.75), "pink.light", { alpha: 0.55 }], [round(80, 98, 22) + round(300, 96, 18), "gold"], [round(82, 214, 17) + round(300, 204, 24), "cream"], ["M0 40H380V72H0z", "pink.shade", { alpha: 0.5 }]] },
      { d: box(14, 32, 352, 26, 13), color: "gold", lip: 9 },
    ],
  },
  speaker: {
    w: 120, h: 190, size: { ...scenery, rim: 6 }, shadow: round(60, 180, 54, 9),
    pieces: [{ d: poly([[17, 12], [103, 12], [109, 178], [11, 178]], 12), color: "night", marks: [
      [round(60, 54, 25), "night.light"], [round(60, 54, 14), "night.shade"], [round(60, 122, 38), "night.light"], [round(60, 122, 25), "night.shade"], [round(60, 122, 10), "pink"]] }],
  },
};

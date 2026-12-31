/** The six friends, standing at x = 200 with their feet at y = 444. Stay between x = 14 and x = 386, or the outline touches the edge of the picture. Front view, so the arms and most faces are the same on both sides. */
import { petals, poly, round } from "@jiab-ui/react/shapes";
import type { Mark, Piece } from "./paint";
import { flip, lean, pair, shine, tube, under } from "./tube";

type Friend = "otter" | "buffalo" | "kitty" | "duck" | "gecko" | "elephant";
const LINE = 24;
const body = "M200 112C262 112 296 146 299 202C301 236 307 254 316 288C327 330 326 366 310 392C296 414 268 424 200 424C132 424 104 414 90 392C74 366 73 330 84 288C93 254 99 236 101 202C104 146 138 112 200 112z";

/** What an open eye looks like while it is shut. Null means that part is gone. */
const shut = new Map<Mark, Mark | null>();
/** A shut eye: a small line that hangs down. */
const lid = (x: number, y: number, w: number) => `M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`;
const blinks = (open: Mark, closed: Mark | null) => (shut.set(open, closed), open);
export const eyes = (y: number, dx: number, [w, h] = [13, 16.5], [left, up, r] = [4, 6, 5]): Mark[] => [
  blinks([pair(200, dx, y, w, h), "ink"], [lid(200 - dx, y, 16) + lid(200 + dx, y, 16), "ink", { w: 8 }]),
  blinks([round(200 - dx - left, y - up, r) + round(200 + dx - left, y - up, r), "white"], null),
];
/** The same drawing in the moment it blinks. */
export const blinking = (pieces: readonly Piece[]): Piece[] => pieces.map((p) => ({ ...p, marks: p.marks?.map((m) => (shut.has(m) ? shut.get(m)! : m)).filter((m) => m !== null) }));
const cheeks = (y: number, dx: number): Mark => [pair(200, dx, y, 18, 12), "red", { alpha: 0.5 }];
const belly = (y = 362): Mark => [round(200, y, 68, 48), "coat.belly"];
const mouth = (y: number, w = 17): Mark => [`M${200 - w * 2} ${y}Q${200 - w} ${y + 15} 200 ${y}Q${200 + w} ${y + 15} ${200 + w * 2} ${y}`, "ink", { w: 7 }];
const glow = shine("M124 188Q128 154 154 139", 12);

const arm = [[98, 284, 14], [78, 312, 21], [68, 340, 20]] as const;
const arms = [tube(arm), tube(flip(arm, 200))] as const;
const armLines = arms.map((d) => under(d, LINE));
const armPieces: Piece[] = arms.map((d) => ({ d, color: "coat", lip: 12 }));

const catEar = "M106 190C98 146 96 104 102 74Q106 60 118 69C140 86 160 106 172 128z", catEarRight = "M294 190C302 146 304 104 298 74Q294 60 282 69C260 86 240 106 228 128z";
const horn = [[134, 154, 21], [84, 148, 22], [50, 110, 17], [54, 54, 6]] as const;
const cowEar = [[120, 200, 13], [82, 200, 19], [46, 188, 9]] as const;
const duckWing = [[104, 276, 15], [76, 312, 26], [40, 338, 11]] as const;
const geckoArm = [[104, 312, 17], [58, 298, 19], [34, 250, 20]] as const;
const trunk = tube([[200, 200, 31], [200, 250, 28], [220, 290, 23], [262, 296, 17]]);
const beak = "M150 238C150 221 176 213 200 213C224 213 250 221 250 238C250 256 224 263 200 263C176 263 150 256 150 238z";
const wideHead = "M200 146C262 140 322 158 325 212C327 250 298 264 295 288C293 310 312 326 315 354C318 402 286 424 200 424C114 424 82 402 85 354C88 326 107 310 105 288C102 264 73 250 75 212C78 158 138 140 200 146z";
const ball = (x: number) => round(x, 140, 41);

export const friends: Record<Friend, readonly Piece[]> = {
  otter: [
    { d: tube([[270, 388, 32], [328, 392, 32], [360, 352, 25], [372, 304, 13]]), color: "coat" },
    { d: round(108, 164, 25), color: "coat", lip: 0, marks: [[round(106, 166, 13), "coat.shade"]] },
    { d: round(292, 164, 25), color: "coat", lip: 0, marks: [[round(294, 166, 13), "coat.shade"]] },
    { d: body, color: "coat", marks: [
      ["M200 216C214 198 280 198 280 240C280 278 242 292 200 292C158 292 120 278 120 240C120 198 186 198 200 216z", "coat.belly"], belly(370), ...eyes(196, 54), cheeks(240, 66),
      ["M176 224Q200 210 224 224Q226 240 200 249Q174 240 176 224z", "ink"], mouth(259, 14), glow, ...armLines] },
    ...armPieces,
  ],
  kitty: [
    { d: tube([[272, 394, 24], [328, 402, 24], [360, 374, 21], [367, 330, 18], [363, 292, 14]]), color: "coat", marks: [["M332 372L380 400M340 342L392 346", "coat.shade", { w: 12 }]] },
    { d: catEar, color: "coat", marks: [["M120 160C116 130 116 110 119 98C132 108 142 118 150 130z", "pink"]] },
    { d: catEarRight, color: "coat", marks: [["M280 160C284 130 284 110 281 98C268 108 258 118 250 130z", "pink"]] },
    { d: body, color: "coat", marks: [
      ["M176 108V144M200 108V156M224 108V144", "coat.shade", { w: 12 }], belly(), ...eyes(206, 52), cheeks(238, 74), ["M187 226Q200 219 213 226Q211 238 200 241Q189 238 187 226z", "pink.shade"], mouth(248, 12), glow, ...armLines] },
    ...armPieces,
  ],
  buffalo: [
    { d: tube(horn), color: "cream", lip: 10 },
    { d: tube(flip(horn, 200)), color: "cream", lip: 10 },
    { d: tube(cowEar), color: "coat", lip: 10, marks: [[lean(76, 200, 18, 8, 8), "pink"]] },
    { d: tube(flip(cowEar, 200)), color: "coat", lip: 10, marks: [[lean(324, 200, 18, 8, -8), "pink"]] },
    { d: body, color: "coat", marks: [belly(368), ...eyes(196, 54), cheeks(226, 86), under("M148 152C142 112 168 88 200 88C232 88 258 112 252 152Q240 172 226 154Q213 176 200 156Q187 176 174 154Q160 172 148 152z", LINE), ...armLines] },
    { d: "M148 152C142 112 168 88 200 88C232 88 258 112 252 152Q240 172 226 154Q213 176 200 156Q187 176 174 154Q160 172 148 152z", color: "mane", lip: 12 },
    { d: round(200, 254, 78, 42), color: "pink", lip: 14, inside: true, marks: [[pair(200, 24, 244, 8, 10), "pink.deep"], ["M180 266Q200 281 220 266", "ink", { w: 7 }]] },
    ...armPieces,
  ],
  duck: [
    { d: tube([[196, 126, 12], [184, 104, 12], [174, 94, 7]]), color: "coat", lip: 0 },
    { d: tube([[204, 126, 13], [207, 102, 13], [220, 84, 8]]), color: "coat", lip: 0 },
    { d: body, color: "coat", marks: [belly(364), ...eyes(198, 56), cheeks(236, 82), under(beak, LINE - 6), glow, under(tube(duckWing), LINE), under(tube(flip(duckWing, 200)), LINE)] },
    { d: beak, color: "orange", lip: 12, inside: true, marks: [["M152 238Q200 249 248 238", "orange.deep", { w: 6 }]] },
    { d: tube(duckWing), color: "coat", lip: 12 },
    { d: tube(flip(duckWing, 200)), color: "coat", lip: 12 },
  ],
  gecko: [
    { d: tube([[270, 390, 30], [330, 396, 28], [365, 368, 22], [372, 330, 12]]), color: "coat" },
    // the head comes up between the eyes, so a hat has something to sit on
    { d: round(200, 148, 46, 28), color: "coat", lip: 0, rim: 0 },
    { d: wideHead, color: "coat", marks: [
      [round(200, 148, 46, 28), "coat"],
      belly(366), under(ball(132), LINE), under(ball(268), LINE), ["M130 234Q200 276 270 234", "ink", { w: 8 }], cheeks(240, 96),
      [round(200, 184, 12, 10) + round(104, 204, 13, 11) + round(296, 204, 13, 11) + round(118, 330, 11, 9), "orange"], under(tube(geckoArm), LINE), under(tube(flip(geckoArm, 200)), LINE)] },
    ...[132, 268].map((x): Piece => ({ d: ball(x), color: "coat", lip: 10, marks: [
      blinks([round(x, 140, 27), "white"], null),
      blinks([round(x + (x < 200 ? 5 : -5), 143, 14, 18), "ink"], [lid(x, 142, 20), "ink", { w: 8 }]),
      blinks([round(x + (x < 200 ? 1 : -9), 136, 5.5), "white"], null),
    ] })),
    { d: tube(geckoArm), color: "coat", lip: 12 },
    { d: tube(flip(geckoArm, 200)), color: "coat", lip: 12 },
  ],
  elephant: [
    { d: round(84, 190, 62, 68), color: "coat", marks: [[round(82, 192, 38, 44), "pink.light"]] },
    { d: round(316, 190, 62, 68), color: "coat", marks: [[round(318, 192, 38, 44), "pink.light"]] },
    { d: body, color: "coat", marks: [belly(374), ...eyes(200, 62), cheeks(238, 80), glow, under(trunk, LINE - 6), [round(200, 184, 46, 26), "coat"], ...armLines] },
    { d: trunk, color: "coat", lip: 12, rim: 0, inside: true, marks: [["M178 226Q200 234 222 226M178 248Q200 256 222 248", "coat.shade", { w: 6 }]] },
    ...armPieces,
  ],
};

/** One foot around 0, 0. A friend stands on two, 48 to the left and right of the middle and 424 down. */
export const foot = (color: "coat" | "orange"): Piece => ({ d: round(0, 0, 37, 20), color, lip: 9, rim: 0 });

/** Hats rest on a head that starts at y = 112. */
export const hats: Record<"party" | "crown" | "beanie" | "straw" | "leaf" | "cone" | "flower", readonly Piece[]> = {
  party: [
    { d: "M190 16Q200 2 210 16L258 122Q262 134 248 137Q200 148 152 137Q138 134 142 122z", color: "pink", marks: [[round(184, 72, 11) + round(226, 88, 12) + round(172, 122, 13) + round(214, 128, 9) + round(203, 40, 8), "gold.light"], shine("M178 58L170 78", 8)] },
    { d: round(200, 8, 19), color: "gold", lip: 8, rim: 6 },
  ],
  crown: [
    { d: poly([[112, 140, 12], [100, 60, 8], [152, 98, 8], [200, 38, 8], [248, 98, 8], [300, 60, 8], [288, 140, 12]]), color: "gold", marks: [[round(152, 118, 9) + round(248, 118, 9), "blue"], [round(200, 114, 12), "red"], shine("M120 90L124 114", 8)] },
  ],
  beanie: [
    { d: round(200, 22, 24), color: "cream", lip: 9, rim: 6 },
    { d: "M104 140C100 74 146 40 200 40C254 40 300 74 296 140z", color: "blue", marks: [["M96 96Q200 62 304 96", "white", { w: 17 }], shine("M126 76Q134 64 146 58", 8)] },
    { d: "M100 120Q200 96 300 120Q314 124 312 139Q310 154 296 151Q200 132 104 151Q90 154 88 139Q86 124 100 120z", color: "blue", lip: 11, marks: [["M136 108V152M168 102V148M200 100V146M232 102V148M264 108V152", "blue.shade", { w: 6 }]] },
  ],
  straw: [
    { d: "M56 126C96 108 304 98 346 112C360 118 356 132 340 138C270 164 130 168 62 150C44 146 42 132 56 126z", color: "gold", lip: 13 },
    { d: "M128 122C124 70 150 40 200 40C250 40 276 66 274 116Q200 142 128 122z", color: "gold", lip: 0, marks: [["M120 112Q200 132 282 104", "red", { w: 26 }], shine("M150 82Q156 66 172 60", 9)] },
  ],
  leaf: [
    { d: tube([[198, 62, 8], [200, 40, 8]]), color: "brown", lip: 0, rim: 4 },
    { d: "M96 148C94 88 140 56 200 56C260 56 306 88 304 148Q290 172 270 154Q252 178 230 158Q214 180 196 160Q176 180 160 158Q142 176 128 156Q108 172 96 148z", color: "green", lip: 13, marks: [shine("M120 112Q130 90 150 81", 9)] },
    { d: "M206 52C214 26 244 18 268 26C262 50 236 64 206 52z", color: "green", lip: 9, marks: [["M218 48L250 34", "green.shade", { w: 6 }]] },
  ],
  cone: [
    { d: "M190 44Q200 36 210 44C250 80 306 116 354 134Q366 142 352 150C290 172 110 172 48 150Q34 142 46 134C94 116 150 80 190 44z", color: "tan", marks: [["M200 40L130 170M200 40L270 170M200 40V176M112 104Q200 134 288 104", "tan.shade", { w: 6 }], shine("M150 84Q136 96 118 107", 8)] },
  ],
  flower: [{ d: petals(272, 122, 5, 17, 18), color: "cream", lip: 8, rim: 5, marks: [[round(272, 122, 12), "gold"], [round(269, 119, 5), "gold.light"]] }],
};

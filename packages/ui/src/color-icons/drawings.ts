import type { Drawing, Mark } from "./icon";
import { arc, bar, box, gear, heart, petals, poly, puff, ring, round, spin, star, starPoints, turn, type Point } from "./shapes";

/** The white shine at the top left. */
const shine = (d: string, w = 4.5): Mark => [d, "white", { w, alpha: 0.95 }];
const dot = (x: number, y: number, r = 2.4): Mark => [round(x, y, r), "white", { alpha: 0.95 }];
/** A soft stripe of light across a flat face. */
const gleam = (x: number, w: number, alpha = 0.28): Mark => [poly([[x + 40, -10], [x + 40 + w, -10], [x - 40 + w, 110], [x - 40, 110]]), "white", { alpha }];
/** The dark line around a piece that lies on top of this one. */
const under = (d: string, w = 9): Mark => [d, "ink", { w }];
const face = (x: number, y: number, s = 1): Mark[] => [
  [round(x - 11 * s, y, 3.6 * s, 4.6 * s) + round(x + 11 * s, y, 3.6 * s, 4.6 * s), "ink"],
  [round(x - 12 * s, y - 1.8 * s, 1.4 * s) + round(x + 10 * s, y - 1.8 * s, 1.4 * s), "white"],
  [`M${x - 4.5 * s} ${y + 4.5 * s}Q${x} ${y + 9.5 * s} ${x + 4.5 * s} ${y + 4.5 * s}`, "ink", { w: 2.8 * s }],
  [round(x - 18.5 * s, y + 6 * s, 3.8 * s, 2.6 * s) + round(x + 18.5 * s, y + 6 * s, 3.8 * s, 2.6 * s), "red", { alpha: 0.5 }],
];
/** Every second half of a star tip is darker, like a cut stone. */
const facets = (cx: number, cy: number, outer: number, inner: number): Mark[] => {
  const p = starPoints(cx, cy, outer * 1.15, inner);
  return [0, 2, 4, 6, 8].map((i): Mark => [poly([[cx, cy], p[i]!, p[i + 1]!]), "tone.shade", { alpha: 0.35 }]);
};

const spun = (x: number, y: number) => {
  const [p] = spin([[x, y]], -38, 44, 58);
  return [p![0], p![1]] as const;
};
const gem: Point[] = [[29, 19], [71, 19], [87, 41], [50, 85], [13, 41]];
const tray = "M13 58H27V71H73V58H87V78Q87 87 78 87H22Q13 87 13 78z";
const mapPin = "M64 62C61 62 47 47 47 34a17 17 0 0 1 34 0C81 47 67 62 64 62z";
const friend = { body: "M10 82C10 66 21 58 36 58C51 58 62 66 62 82Q62 87 57 87H15Q10 87 10 82z", head: round(36, 41, 18.5) };
const note = box(11, 34, 73, 43, 8);
const envelope = "M13 53Q13 47 18 50L45 68Q50 71 55 68L82 50Q87 47 87 53V78Q87 87 78 87H22Q13 87 13 78z";
const leafAt = (x: number, y: number) => `M${x - 7} ${y + 6}C${x - 9} ${y - 5} ${x - 1} ${y - 9} ${x + 8} ${y - 7}C${x + 9} ${y + 3} ${x + 3} ${y + 9} ${x - 7} ${y + 6}z`;
/** An open hand, thumb on the left. `flip` -1 puts it on the right. */
const openHand: Point[] = [
  [28, 58, 3], [28, 24, 5.4], [39.5, 24, 5.4], [40.2, 38, 0.5], [41, 13, 5.4], [52, 13, 5.4], [52.6, 36, 0.5], [53.3, 16, 5.4], [64.3, 16, 5.4], [65, 38, 0.5], [65.7, 26, 5.2], [76.4, 26, 5.2],
  [76.4, 64, 18], [64, 89, 15], [41, 89, 15], [27, 76, 10], [9, 54, 5.5], [18.5, 46, 5.5],
];
function hand(x: number, y: number, s: number, degrees: number, flip = 1) {
  const put = (points: readonly Point[]) => spin(points.map(([px, py, r]): Point => [50 + (px - 50) * s * flip, 50 + (py - 50) * s, (r ?? 0) * s]), degrees).map(([px, py, r]): Point => [px + x - 50, py + y - 50, r]);
  const line = (from: Point, to: Point): Mark => {
    const [a, b] = put([from, to]);
    return [`M${a![0].toFixed(1)} ${a![1].toFixed(1)}L${b![0].toFixed(1)} ${b![1].toFixed(1)}`, "tone.shade", { w: 3.4 * s }];
  };
  return { d: poly(put(openHand)), lines: [line([40.2, 34], [40.2, 52]), line([52.6, 32], [52.6, 51]), line([65, 34], [65, 52])] };
}
const links = [box(3, 33, 56, 34, 17) + box(15, 45, 32, 10, 5), box(41, 33, 56, 34, 17) + box(53, 45, 32, 10, 5)] as const;
const bolt = (x: number, y: number, s: number) => poly(([[6, -24], [-15, 4], [-2, 4], [-6, 24], [15, -5], [2, -5]] as const).map(([px, py]): Point => [x + px * s, y + py * s, 2 * s]));
const cross: Point[] = [[39, 14], [61, 14], [61, 39], [86, 39], [86, 61], [61, 61], [61, 86], [39, 86], [39, 61], [14, 61], [14, 39], [39, 39]];

/** Every drawing sits on a 100 by 100 board. Keep it between 10 and 90, also after the tilt, so there is room for the outline. */
export const drawings = {
  // Getting around
  Home: {
    tone: "red",
    pieces: [
      { d: box(64, 19, 12, 24, 3), color: "steel" },
      { d: poly([[50, 22], [79, 48], [79, 85, 7], [21, 85, 7], [21, 48]]), color: "cream", marks: [[poly([[50, 22], [86, 54], [86, 60], [50, 33], [14, 60], [14, 54]]), "cream.shade"]] },
      { d: "M41 86V67a9 9 0 0 1 18 0V86z", color: "brown", lip: 0, inside: true, marks: [[round(54, 71, 2), "gold"]] },
      { d: bar([[16, 48], [50, 19], [84, 48]], 15, 6), color: "tone", marks: [shine("M29 38L42 27")] },
    ],
  },
  Search: {
    tone: "gold",
    pieces: [
      { d: bar([[62, 62], [80, 80]], 17, 6), color: "brown", marks: [shine("M66 74L68 76", 3)] },
      { d: round(42, 42, 22), color: "blue", inside: true, lip: 0, rim: 0, marks: [[round(47, 48, 20), "blue.light", { alpha: 0.5 }], shine("M28 42Q29 30 40 28", 6), dot(30, 51, 3)] },
      { d: ring(42, 42, 29, 18), color: "tone", lip: 5, marks: [shine("M18 38Q21 23 33 18.5", 3.5)] },
    ],
  },
  Settings: {
    tone: "steel",
    pieces: [{ d: gear(50, 50, 38, 28.5, 8, 4.5) + round(50, 50, 13), color: "tone", marks: [shine("M29 41Q32 32 40 28"), dot(26.5, 49)] }],
  },
  Bell: {
    tone: "gold", tilt: 9,
    pieces: [
      { d: round(50, 77, 10), color: "orange", lip: 4 },
      { d: round(50, 17, 6), color: "orange", lip: 3, rim: 2 },
      { d: "M50 18C34 18 27 30 27 44C27 57 21 61 17 68Q14 76 23 76H77Q86 76 83 68C79 61 73 57 73 44C73 30 66 18 50 18z", color: "tone", marks: [gleam(66, 9), shine("M35 50Q34 34 42 28"), dot(35, 59)] },
    ],
  },
  Chat: {
    tone: "blue",
    pieces: [{
      d: "M32 17H68Q87 17 87 36V48Q87 67 68 67H53L38 81Q31 86 31 78V67Q13 66 13 48V36Q13 17 32 17z", color: "tone",
      marks: [[round(33, 41, 5.5) + round(50, 41, 5.5) + round(67, 41, 5.5), "white"], shine("M20 36Q21 25 31 24"), gleam(86, 8)],
    }],
  },
  Mail: {
    tone: "pink", tilt: -6,
    pieces: [
      { d: box(13, 24, 74, 54, 10), color: "cream", marks: [["M17 76L42 52M83 76L58 52", "cream.shade", { w: 3.5 }]] },
      { d: "M13 33Q13 23 23 23H77Q87 23 87 33L58 55Q50 61 42 55z", color: "tone", lip: 5, inside: true, marks: [shine("M21 31Q22 29 26 29H36", 4)] },
      { d: heart(50, 52, 0.27), color: "red", lip: 2.5, rim: 0, inside: true },
    ],
  },
  Calendar: {
    tone: "red",
    pieces: [
      { d: box(29, 13, 10, 21, 5), color: "steel", lip: 0 },
      { d: box(61, 13, 10, 21, 5), color: "steel", lip: 0 },
      { d: box(15, 21, 70, 65, 13), color: "cream", marks: [[box(26, 51, 11, 10, 3) + box(44.5, 51, 11, 10, 3) + box(26, 66, 11, 10, 3) + box(63, 51, 11, 10, 3) + box(63, 66, 11, 10, 3), "cream.shade"], [heart(50, 71, 0.2), "tone"]] },
      { d: "M15 44V34Q15 21 28 21H72Q85 21 85 34V44z", color: "tone", lip: 5, inside: true, marks: [shine("M22 34Q23 28 29 28H31", 4)] },
      { d: box(30.5, 15, 7, 17, 3.5) + box(62.5, 15, 7, 17, 3.5), color: "steel", lip: 0, rim: 2, inside: true },
    ],
  },
  Clock: {
    tone: "red",
    pieces: [
      { d: bar([[31, 72], [24, 84]], 10, 5) + bar([[69, 72], [76, 84]], 10, 5), color: "steel", lip: 3 },
      { d: poly(spin([[13, 27], [18, 14], [34, 14], [39, 27]], -38, 26, 24), 7), color: "gold", lip: 4 },
      { d: poly(spin([[61, 27], [66, 14], [82, 14], [87, 27]], 38, 74, 24), 7), color: "gold", lip: 4 },
      { d: round(50, 52, 33), color: "tone", marks: [shine("M24 48Q26 34 36 28", 4)] },
      { d: round(50, 51, 22), color: "cream", lip: 0, rim: 0, inside: true, marks: [[round(50, 48, 22) + round(50, 54, 22), "cream.shade", { alpha: 0 }], ["M50 38V52L59 57", "ink", { w: 5.5 }]] },
    ],
  },
  User: {
    tone: "blue",
    pieces: [
      { d: "M15 82C15 63 30 54 50 54C70 54 85 63 85 82Q85 87 80 87H20Q15 87 15 82z", color: "tone", marks: [shine("M24 75Q27 67 35 64")] },
      { d: round(50, 34, 21), color: "gold", marks: [shine("M34 31Q36 22 43 19", 3.5), ...face(50, 35, 0.85)] },
    ],
  },
  Pin: {
    tone: "red",
    pieces: [
      { d: "M50 88C44 88 19 62 19 42a31 31 0 0 1 62 0C81 62 56 88 50 88z", color: "tone", marks: [shine("M27 42Q28 27 41 21")] },
      { d: round(50, 42, 12), color: "cream", lip: 0, rim: 0, inside: true, marks: [[round(50, 42, 12) + round(50, 46, 12), "cream.shade", { alpha: 0.9 }], [round(50, 45, 10), "cream"]] },
    ],
  },
  Globe: {
    tone: "blue",
    pieces: [{
      d: round(50, 50, 37), color: "tone",
      marks: [
        ["M16 34C22 20 38 14 46 20C52 25 44 31 41 36C38 42 43 47 37 51C31 54 27 47 20 47C13 47 12 41 16 34z", "green"],
        ["M56 47C64 41 78 43 88 50V68C80 80 66 82 64 73C62 65 51 57 56 47z", "green"],
        ["M60 14C70 14 82 26 82 33C76 38 68 33 64 27C61 23 55 16 60 14z", "green"],
        ["M30 68C36 65 42 70 41 76C40 81 32 80 28 76C26 73 27 70 30 68z", "green"],
        shine("M21 42Q25 29 36 23", 4.5),
      ],
    }],
  },
  Map: {
    tone: "red",
    pieces: [
      {
        d: poly([[13, 29], [37, 19], [62, 29], [87, 19], [87, 76], [62, 86], [37, 76], [13, 86]], 4), color: "cream",
        marks: [
          ["M0 66Q20 50 38 58T70 60T100 50V100H0z", "green"], ["M37 0H62V100H37z", "cream.shade", { alpha: 0.4 }],
          ["M23 70L30 64M38 61L45 61M50 66L56 68", "red", { w: 4 }], under(mapPin),
        ],
      },
      { d: mapPin, color: "tone", lip: 4, marks: [[round(64, 35, 6.5), "cream"], shine("M53 34Q54 26 59 23.5", 3)] },
    ],
  },
  Flag: {
    tone: "red",
    pieces: [
      { d: box(18, 14, 11, 75, 5), color: "brown" },
      { d: "M29 20C40 13 50 16 59 21C68 26 76 26 83 22Q87 20 87 25V55Q87 59 84 61C75 66 66 65 57 60C48 55 39 55 29 61z", color: "tone", marks: [["M56 0C62 30 50 50 60 80H76C66 50 80 30 72 0z", "tone.shade", { alpha: 0.35 }], shine("M36 28Q41 25 47 26")] },
      { d: round(23.5, 18, 7.5), color: "gold", lip: 3, rim: 2 },
    ],
  },
  Users: {
    tone: "blue",
    pieces: [
      { d: "M43 76C43 60 54 52 67 52C81 52 90 60 90 76Q90 81 85 81H48Q43 81 43 76z", color: "pink", marks: [under(friend.body), under(friend.head)] },
      { d: round(67, 32, 17), color: "tan", marks: [shine("M54 30Q56 23 61 20", 3.5), ...face(68, 33, 0.68)] },
      { d: friend.body, color: "tone", marks: [shine("M18 77Q20 70 27 67", 4)] },
      { d: friend.head, color: "gold", marks: [shine("M21 38Q23 30 29 27", 3.5), ...face(36, 42, 0.74)] },
    ],
  },
  Phone: {
    tone: "lilac", tilt: 7,
    pieces: [
      { d: box(26, 12, 48, 76, 12), color: "tone", marks: [[round(50, 76.5, 3.4), "tone.deep"]] },
      { d: box(33, 20, 34, 50, 6), color: "blue", lip: 0, rim: 0, inside: true, marks: [["M20 58Q36 48 50 56T80 54V80H20z", "blue.shade", { alpha: 0.5 }], [heart(50, 43, 0.34), "white"], gleam(56, 8, 0.25)] },
    ],
  },
  // Actions
  ArrowLeft: { tone: "main", pieces: [{ d: poly([[86, 38], [51, 38], [51, 16], [12, 50], [51, 84], [51, 62], [86, 62]], 6), color: "tone", marks: [shine("M23 46L43 28.5"), shine("M59 45H68", 4)] }] },
  ArrowRight: { tone: "main", pieces: [{ d: poly([[14, 38], [49, 38], [49, 16], [88, 50], [49, 84], [49, 62], [14, 62]], 6), color: "tone", marks: [shine("M21 48Q21 45 24 45H36"), shine("M56 29L62 34", 4)] }] },
  ArrowUp: { tone: "main", pieces: [{ d: poly([[50, 12], [84, 51], [62, 51], [62, 86], [38, 86], [38, 51], [16, 51]], 6), color: "tone", marks: [shine("M28 43L46 22.5"), shine("M45 58V67", 4)] }] },
  ArrowDown: { tone: "main", pieces: [{ d: poly([[50, 88], [16, 49], [38, 49], [38, 14], [62, 14], [62, 49], [84, 49]], 6), color: "tone", marks: [shine("M45 34V24Q45 21 48 21"), shine("M27 55.5H34", 4)] }] },
  Refresh: {
    tone: "green",
    pieces: [
      { d: turn(50, 50, 26, 14, 198, 318, 15, 23), color: "tone", marks: [shine("M27 41Q31 31 40 27.5", 4)] },
      { d: turn(50, 50, 26, 14, 18, 138, 15, 23), color: "tone", marks: [shine("M73 62Q72 65 69 68", 3)] },
    ],
  },
  Download: {
    tone: "green",
    pieces: [
      { d: tray, color: "steel", marks: [shine("M19 67V65", 3.5)] },
      { d: poly([[50, 65], [23, 37], [39, 37], [39, 12], [61, 12], [61, 37], [77, 37]], 5), color: "tone", marks: [shine("M45.5 27V21Q45.5 18.5 48 18.5", 4)] },
    ],
  },
  Upload: {
    tone: "blue",
    pieces: [
      { d: tray, color: "steel", marks: [shine("M19 67V65", 3.5)] },
      { d: poly([[50, 11], [77, 40], [61, 40], [61, 65], [39, 65], [39, 40], [23, 40]], 5), color: "tone", marks: [shine("M34 33L46 20.5", 4)] },
    ],
  },
  Share: {
    tone: "blue",
    pieces: [
      { d: bar([[72, 25], [27, 50], [72, 75]], 11, 5), color: "steel", lip: 3 },
      { d: round(27, 50, 16), color: "tone", marks: [shine("M17 48Q18.5 41 24 39", 3.5)] },
      { d: round(72, 26, 14.5), color: "tone", marks: [shine("M62 23Q63 17 68 15", 3.5)] },
      { d: round(72, 74, 14.5), color: "tone", marks: [shine("M62 73Q63 67 68 65", 3.5)] },
    ],
  },
  Link: {
    tone: "blue", tilt: -42,
    pieces: [
      { d: links[0], color: "steel", lip: 4, marks: [shine("M10 47Q12 39 21 38.5H28", 3.5), under(links[1], 12)] },
      { d: links[1], color: "tone", lip: 4, marks: [shine("M48 47Q50 39 59 38.5H70", 3.5)] },
    ],
  },
  Filter: {
    tone: "lilac",
    pieces: [
      { d: poly([[15, 24], [85, 24], [60, 54], [60, 77], [40, 88], [40, 54]], 6), color: "tone", marks: [["M0 0H100V35H0z", "tone.shade"], shine("M33 41L45 55", 4)] },
      { d: box(10, 14, 80, 18, 9), color: "tone", lip: 5, marks: [shine("M19 21H34", 3.5)] },
    ],
  },
  Play: { tone: "green", pieces: [{ d: poly([[23, 8], [92, 50], [23, 92]], 14), color: "tone", marks: [gleam(52, 10), shine("M30 41V26Q30 22.5 33 24")] }] },
  Pause: { tone: "orange", pieces: [{ d: box(17, 14, 27, 72, 9), color: "tone", marks: [shine("M25 37V27Q25 22.5 29 22.5")] }, { d: box(56, 14, 27, 72, 9), color: "tone", marks: [shine("M64 37V27Q64 22.5 68 22.5")] }] },
  Eye: {
    tone: "blue",
    pieces: [
      { d: "M12 52Q10 49 12 46C23 28 36 20 50 20C64 20 77 28 88 46Q90 49 88 52C77 71 64 79 50 79C36 79 23 71 12 52z", color: "cream" },
      { d: round(50, 48, 20), color: "tone", lip: 0, inside: true, marks: [[round(50, 48, 20) + round(50, 48, 14), "tone.shade", { alpha: 0.4 }], [round(50, 48, 10.5), "ink"], [round(44.5, 41.5, 4.5), "white"], [round(56, 55, 2.3), "white"]] },
    ],
  },
  Copy: {
    tone: "blue",
    pieces: [
      { d: box(35, 12, 50, 58, 9), color: "tone", marks: [shine("M43 25Q43 21 47 21H54", 4), under(box(15, 30, 50, 58, 9))] },
      { d: box(15, 30, 50, 58, 9), color: "cream", marks: [["M27 45H53M27 56H53M27 67H43", "steel", { w: 5 }]] },
    ],
  },
  Point: {
    tone: "gold", tilt: -8,
    pieces: [{
      d: poly([[35, 56, 3], [35, 12, 6.8], [49, 12, 6.8], [49.5, 42, 0.5], [50, 37, 5.2], [61, 37, 5.2], [61.6, 46, 0.5], [62, 40, 5], [72.5, 40, 5], [73, 49, 0.5], [73.5, 44, 4.8], [83.5, 44, 4.8], [83.5, 70, 18], [72, 89, 10], [43, 89, 10], [32, 77, 10], [14, 59, 5.5], [23, 50, 6]]), color: "tone",
      marks: [["M49.5 42V56M61.6 46V57M73 49V58", "tone.shade", { w: 3 }], shine("M41 32V21", 3.5)],
    }],
  },
  // Tools
  Lock: {
    tone: "gold", tilt: -5,
    pieces: [
      { d: "M27 50V36a23 23 0 0 1 46 0V50H61V36a11 11 0 0 0-22 0V50z", color: "steel", lip: 4, marks: [shine("M32 34Q34 21 45 19", 3.5)] },
      { d: box(17, 43, 66, 43, 13), color: "tone", marks: [gleam(74, 10), shine("M25 59Q25 51 33 51"), [round(50, 60, 6.5) + "M0 0z", "tone.deep"], [poly([[47, 62], [53, 62], [56, 75], [44, 75]], 2), "tone.deep"]] },
    ],
  },
  Key: {
    tone: "gold", tilt: 42,
    pieces: [
      { d: poly([[43, 44], [57, 44], [57, 61, 0], [71, 61], [71, 71], [57, 71, 0], [57, 76, 0], [68, 76], [68, 87], [43, 87]], 3.5), color: "tone", lip: 4, marks: [shine("M47.5 58V70", 3)] },
      { d: round(50, 29, 21) + round(50, 27, 9), color: "tone", marks: [shine("M34 32Q33 20 42 14", 4)] },
    ],
  },
  Trash: {
    tone: "steel", tilt: -5,
    pieces: [
      { d: box(36, 13, 28, 20, 8) + box(43, 20, 14, 14, 3), color: "tone", lip: 0 },
      { d: poly([[22, 34], [78, 34], [73, 87], [27, 87]], 9), color: "tone", marks: [["M38 50L40 73M50 50V73M62 50L60 73", "tone.shade", { w: 5 }], shine("M30 48L31 58", 4)] },
      { d: box(14, 26, 72, 16, 8), color: "tone", lip: 5, marks: [shine("M22 33H36", 3.5)] },
    ],
  },
  Camera: {
    tone: "lilac",
    pieces: [
      { d: poly([[30, 34], [38, 16], [62, 16], [70, 34]], 6), color: "tone", lip: 0 },
      { d: box(12, 27, 76, 55, 15), color: "tone", marks: [[box(66, 35, 13, 7, 3.5), "gold"], shine("M20 44Q20 35 29 35"), [round(50, 56, 21), "tone.deep"]] },
      { d: round(50, 54, 19), color: "cream", lip: 4, inside: true },
      { d: round(50, 53, 12), color: "blue", lip: 0, rim: 0, inside: true, marks: [[round(50, 53, 6.5), "blue.deep"], [round(45.5, 48.5, 3.2), "white"], [round(55, 58, 1.8), "white"]] },
    ],
  },
  Sound: {
    tone: "orange",
    pieces: [
      { d: arc(50, 50, 32, 8.5, -44, 44), color: "blue", lip: 3, rim: 2 },
      { d: arc(50, 50, 18, 8.5, -46, 46), color: "blue", lip: 3, rim: 2 },
      { d: box(13, 35, 28, 30, 8), color: "steel", marks: [shine("M20 45Q20 42 24 42", 3.5)] },
      { d: poly([[28, 38], [55, 16], [55, 84], [28, 62]], 7), color: "tone", marks: [shine("M36 42L47 32", 4)] },
    ],
  },
  Music: {
    tone: "pink", tilt: 4,
    pieces: [
      { d: poly([[35, 22], [84, 13], [84, 68], [73, 68], [73, 36, 1], [46, 41, 1], [46, 76], [35, 76]], 5), color: "tone", lip: 4, marks: [shine("M42 27L56 24.5", 3.5)] },
      { d: round(32, 74, 15, 12), color: "tone", marks: [shine("M23 73Q24 68 29 67", 3.5)] },
      { d: round(70, 66, 15, 12), color: "tone", marks: [shine("M61 65Q62 60 67 59", 3.5)] },
    ],
  },
  Pencil: {
    tone: "gold", tilt: 42,
    pieces: [
      { d: box(37, 9, 26, 22, 8), color: "pink", lip: 0 },
      { d: poly([[37, 62], [63, 62], [53, 89, 3], [47, 89, 3]]), color: "tan", lip: 0, marks: [[poly([[30, 80], [70, 80], [70, 100], [30, 100]]), "steel.deep"]] },
      { d: poly([[37, 27], [63, 27], [63, 66], [56.5, 62], [50, 66], [43.5, 62], [37, 66]]), color: "tone", lip: 0, rim: 0, marks: [[box(55, 27, 9, 40), "tone.shade"], [box(36, 27, 8.5, 40), "tone.light"]] },
      { d: box(37, 21, 26, 9), color: "steel", lip: 0, rim: 0, inside: true, marks: [["M37 25.5H63", "steel.shade", { w: 2.5 }]] },
    ],
  },
  Book: {
    tone: "blue", tilt: -6,
    pieces: [
      { d: box(18, 14, 65, 73, 11), color: "tone" },
      { d: "M27 66H83V78H27a6 6 0 0 1 0-12z", color: "cream", lip: 0, rim: 0, inside: true, marks: [["M29 72H83", "cream.shade", { w: 2.5 }]] },
      { d: "M18 25Q18 14 29 14H72Q83 14 83 25V66H27Q21 66 18 70z", color: "tone", lip: 0, inside: true, marks: [[box(18, 10, 13, 62), "tone.shade", { alpha: 0.55 }], [star(57, 40, 14), "gold"], shine("M38 22H46", 4)] },
    ],
  },
  Shield: {
    tone: "blue",
    pieces: [{
      d: "M47 13Q50 11.5 53 13C61 17 70 20 80 21Q85 22 85 27V46C85 68 68 82 52 88Q50 88.5 48 88C32 82 15 68 15 46V27Q15 22 20 21C30 20 39 17 47 13z", color: "tone",
      marks: [["M50 0H100V100H50z", "tone.shade", { alpha: 0.4 }], [star(50, 48, 18), "cream"], shine("M23 43V33Q23 29 28 28")],
    }],
  },
  Folder: {
    tone: "gold",
    pieces: [
      { d: "M13 32Q13 19 25 19H39Q44 19 47 23L51 28H74Q87 28 87 40V60H13z", color: "tone", lip: 0, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.6 }]] },
      { d: box(22, 32, 56, 30, 5), color: "cream", lip: 0, rim: 0, inside: true },
      { d: "M11 51Q10 41 20 41H80Q90 41 89 51L86 72Q84 83 74 83H26Q16 83 14 72z", color: "tone", marks: [gleam(76, 9), shine("M20 54Q20 49 25 49H32")] },
    ],
  },
  Unlock: {
    tone: "green", tilt: -5,
    pieces: [
      { d: "M27 56V33a23 23 0 0 1 46 0V34Q73 38 69 38H65Q61 38 61 34V33a11 11 0 0 0-22 0V56z", color: "steel", lip: 4, marks: [shine("M32 31Q34 18 45 16", 3.5)] },
      { d: box(17, 48, 66, 38, 13), color: "tone", marks: [gleam(74, 10), shine("M25 63Q25 56 33 56"), [round(50, 63, 6.5), "tone.deep"], [poly([[47, 65], [53, 65], [56, 77], [44, 77]], 2), "tone.deep"]] },
    ],
  },
  Bulb: {
    tone: "gold",
    pieces: [
      { d: box(41, 75, 18, 14, 6), color: "steel", lip: 4, rim: 0 },
      { d: "M50 10C69 10 81 23 81 40C81 52 73 58 68 65Q66 69 66 73H34Q34 69 32 65C27 58 19 52 19 40C19 23 31 10 50 10z", color: "tone", marks: [["M41 74V56L35 47M59 74V56L65 47M41 56H59", "tone.shade", { w: 4 }], shine("M28 40Q29 25 42 19", 5.5), dot(29.5, 50, 2.8)] },
      { d: box(33, 68, 34, 14, 5), color: "steel", lip: 4, marks: [["M30 75H70", "steel.shade", { w: 2.5 }]] },
    ],
  },
  Palette: {
    tone: "tan",
    pieces: [{
      d: "M51 14C74 14 89 29 89 47C89 61 79 66 69 64C60 62 56 68 60 75C64 82 59 87 51 87C28 87 11 71 11 50C11 29 28 14 51 14z", color: "tone",
      marks: [[round(29, 42, 7.5), "red"], [round(47, 28, 7.5), "gold"], [round(68, 33, 7.5), "green"], [round(29, 62, 7.5), "blue"], [round(75, 50, 6), "lilac"], [round(27, 40, 2) + round(45, 26, 2) + round(66, 31, 2) + round(27, 60, 2), "white", { alpha: 0.9 }]],
    }],
  },
  Headphones: {
    tone: "red",
    pieces: [
      { d: arc(50, 48, 32, 12, 180, 360), color: "tone", lip: 4, marks: [shine("M21 42Q25 26 40 20", 3.5)] },
      { d: box(22, 48, 14, 37, 7), color: "steel", lip: 4 },
      { d: box(64, 48, 14, 37, 7), color: "steel", lip: 4 },
      { d: box(10, 45, 20, 43, 9), color: "tone", marks: [shine("M16.5 62V55", 3.5)] },
      { d: box(70, 45, 20, 43, 9), color: "tone", marks: [shine("M76.5 62V55", 3.5)] },
    ],
  },
  Picture: {
    tone: "gold", tilt: -5,
    pieces: [
      { d: box(12, 18, 76, 65, 12), color: "tone" },
      { d: box(20, 26, 60, 44, 5), color: "blue", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V46H0z", "blue.light", { alpha: 0.6 }], [round(66, 38, 6.5), "cream"], [poly([[34, 90], [62, 50], [95, 90]], 5), "green.shade"], [poly([[5, 90], [38, 42], [70, 90]], 6), "green"]] },
    ],
  },
  Gamepad: {
    tone: "lilac",
    pieces: [{
      d: "M31 27H69C82 27 88 41 90 58C92 74 85 82 77 79C70 76 68 67 61 67H39C32 67 30 76 23 79C15 82 8 74 10 58C12 41 18 27 31 27z", color: "tone",
      marks: [
        [poly([[29, 37], [37, 37], [37, 43], [43, 43], [43, 51], [37, 51], [37, 57], [29, 57], [29, 51], [23, 51], [23, 43], [29, 43]], 2), "tone.deep"],
        [round(62, 52, 5.5), "gold"], [round(74, 44, 5.5), "red"], shine("M17 46Q20 36 27 34", 4),
      ],
    }],
  },
  List: {
    tone: "orange", tilt: -4,
    pieces: [
      { d: box(17, 16, 66, 72, 11), color: "tone" },
      { d: box(25, 25, 50, 53, 5), color: "cream", lip: 0, rim: 0, inside: true, marks: [["M46 41H66M46 54H66M46 67H60", "steel", { w: 5 }], ["M31 41L34 44L39 37M31 54L34 57L39 50", "green", { w: 4 }], [round(35, 67, 3), "steel"]] },
      { d: box(35, 10, 30, 17, 7), color: "steel", lip: 4, marks: [[round(50, 16.5, 2.6), "steel.deep"]] },
    ],
  },
  Broom: {
    tone: "gold", tilt: 38,
    pieces: [
      { d: box(45.5, 4, 9, 46, 4.5), color: "brown", lip: 0, marks: [shine("M49 11V22", 2.5)] },
      { d: "M39 50H61C63 59 69 66 72 80Q50 87 28 80C31 66 37 59 39 50z", color: "tone", lip: 4, marks: [["M43 62L38 78M50 62V80M57 62L62 78", "tone.shade", { w: 3.5 }]] },
      { d: box(36, 45, 28, 12, 5), color: "red", lip: 4 },
    ],
  },
  Controls: {
    tone: "red",
    pieces: [
      { d: box(11, 20, 78, 12, 6), color: "steel", lip: 3, rim: 2 },
      { d: box(11, 45, 78, 12, 6), color: "steel", lip: 3, rim: 2 },
      { d: box(11, 70, 78, 12, 6), color: "steel", lip: 3, rim: 2 },
      { d: round(33, 25, 11.5), color: "tone", lip: 4 },
      { d: round(66, 50, 11.5), color: "green", lip: 4 },
      { d: round(42, 75, 11.5), color: "gold", lip: 4 },
    ],
  },
  Bug: {
    tone: "red", tilt: 10,
    pieces: [
      { d: bar([[41, 24], [35, 15]], 6, 3) + bar([[59, 24], [65, 15]], 6, 3) + bar([[26, 48], [15, 43]], 6, 3) + bar([[74, 48], [85, 43]], 6, 3) + bar([[26, 68], [17, 76]], 6, 3) + bar([[74, 68], [83, 76]], 6, 3), color: "steel", lip: 0, rim: 0, marks: [["M0 0H100V100H0z", "steel.deep"]] },
      { d: round(50, 31, 15.5), color: "steel", lip: 0, marks: [["M0 0H100V100H0z", "steel.deep"], [round(43.5, 25.5, 3.2) + round(56.5, 25.5, 3.2), "white"], under(round(50, 59, 28), 7)] },
      { d: round(50, 59, 28), color: "tone", marks: [["M50 28V92", "ink", { w: 4 }], [round(36, 52, 5.2) + round(64, 52, 5.2) + round(39, 71, 4.6) + round(61, 71, 4.6), "ink"], shine("M28 51Q31 42 37 38", 4)] },
    ],
  },
  Offline: {
    tone: "steel",
    pieces: [
      { d: arc(50, 76, 50, 11, -127, -53), color: "tone", lip: 4, rim: 2, marks: [under(bar([[22, 18], [80, 84]], 11, 5), 9)] },
      { d: arc(50, 76, 31, 11, -127, -53), color: "tone", lip: 4, rim: 2, marks: [under(bar([[22, 18], [80, 84]], 11, 5), 9)] },
      { d: round(50, 74, 9), color: "tone", lip: 4, rim: 2 },
      { d: bar([[22, 18], [80, 84]], 11, 5), color: "red", lip: 4 },
    ],
  },
  // Shop
  Bag: {
    tone: "main",
    pieces: [
      { d: "M31 42V31a19 19 0 0 1 38 0V42H59V31a9 9 0 0 0-18 0V42z", color: "brown", lip: 3 },
      { d: poly([[24, 33], [76, 33], [85, 87], [15, 87]], 11), color: "tone", marks: [shine("M27 52Q28 42 34 42"), ...face(50, 58, 1.05)] },
    ],
  },
  Basket: {
    tone: "red",
    pieces: [
      { d: arc(50, 44, 26, 9, 180, 360), color: "steel", lip: 3 },
      { d: poly([[17, 46], [83, 46], [76, 86], [24, 86]], 9), color: "tone", marks: [["M36 62L37.5 73M50 62V73M64 62L62.5 73", "tone.deep", { w: 5.5 }]] },
      { d: box(11, 40, 78, 16, 7), color: "tone", lip: 5, marks: [shine("M19 47H33", 3.5)] },
    ],
  },
  Gift: {
    tone: "pink",
    pieces: [
      { d: box(19, 42, 62, 45, 9), color: "tone", marks: [["M0 40H100V54H0z", "tone.shade"]] },
      { d: box(43, 42, 14, 45), color: "gold", lip: 6, rim: 0, inside: true, marks: [["M40 40H60V54H40z", "gold.shade"]] },
      { d: box(13, 32, 74, 19, 7), color: "tone", lip: 5, marks: [shine("M21 39H32", 3.5)] },
      { d: box(43, 32, 14, 19), color: "gold", lip: 5, rim: 0, inside: true },
      { d: "M50 32C40 34 24 33 23 23C22 13 38 9 50 27C62 9 78 13 77 23C76 33 60 34 50 32z", color: "gold", lip: 4, marks: [[round(34, 23, 5, 3.5) + round(66, 23, 5, 3.5), "gold.deep"]] },
      { d: box(43, 21, 14, 14, 6), color: "gold", lip: 4, inside: true },
    ],
  },
  Box: {
    tone: "tan",
    pieces: [
      { d: box(16, 34, 68, 52, 9), color: "tone", marks: [["M62 74H74M68 74V66M65 68.5L68 65L71 68.5", "tone.deep", { w: 3 }]] },
      { d: poly([[25, 16], [75, 16], [87, 42], [13, 42]], 6), color: "tone", lip: 4, marks: [["M0 0H100V38H0z", "tone.light", { alpha: 0.5 }], shine("M28 24H34", 4)] },
      { d: poly([[44, 16], [56, 16], [58, 42], [58, 56, 3], [42, 56, 3], [42, 42]]), color: "cream", lip: 0, rim: 0, inside: true, marks: [["M40 38H60V60H40z", "cream.shade", { alpha: 0.6 }]] },
    ],
  },
  Tag: {
    tone: "green", tilt: 38,
    pieces: [{
      d: poly([[42, 14], [58, 14], [75, 32], [75, 83], [25, 83], [25, 32]], 8) + round(50, 31, 8), color: "tone",
      // the percent sign is turned back, so it stands up straight
      marks: [gleam(72, 9), shine("M32 44V38L36 33"), [bar(spin([[36, 71], [52, 45]], -38, 44, 58), 5.5, 2.5), "white"], [round(...spun(36, 50), 5) + round(...spun(52, 66), 5), "white"]],
    }],
  },
  Ticket: {
    tone: "orange", tilt: -14,
    pieces: [{ d: "M14 36Q14 28 22 28H78Q86 28 86 36V42a8 8 0 0 0 0 16V64Q86 72 78 72H22Q14 72 14 64V58a8 8 0 0 0 0-16z", color: "tone", marks: [["M66 34V36M66 45V47M66 56V58M66 66V67", "tone.deep", { w: 4 }], [star(42, 49, 14), "cream"], shine("M22 37Q22 35 25 35H30", 4)] }],
  },
  Coin: {
    tone: "gold",
    pieces: [
      { d: round(50, 50, 37), color: "tone", lip: 8, marks: [shine("M20 45Q23 28 38 21", 4)] },
      { d: round(50, 48, 26), color: "tone", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.75 }], [round(50, 51, 25), "tone"], [star(50, 51.5, 18, 9.5, 3), "tone.deep"], [star(50, 48.5, 18, 9.5, 3), "cream"]] },
    ],
  },
  Card: {
    tone: "lilac", tilt: -8,
    pieces: [{ d: box(13, 24, 74, 53, 11), color: "tone", marks: [["M0 35H100V47H0z", "tone.deep"], [box(21, 54, 17, 12, 3.5), "gold"], ["M62 62H76", "white", { w: 5, alpha: 0.9 }], gleam(70, 8, 0.2), shine("M22 31H31", 3)] }],
  },
  Gem: {
    tone: "blue",
    pieces: [{ d: poly(gem, 6), color: "tone", rim: 0, marks: [
      ["M10 10H90V41H10z", "tone.light", { alpha: 0.75 }], [poly([[29, 19], [38, 41], [13, 41]]), "tone"], [poly([[71, 19], [87, 41], [62, 41]]), "tone.shade", { alpha: 0.55 }],
      [poly([[62, 41], [90, 41], [50, 88]]), "tone.shade", { alpha: 0.7 }], [poly([[10, 41], [38, 41], [50, 88]]), "tone.light", { alpha: 0.35 }], shine("M31 26L26 33"), dot(23, 38, 2.2),
    ] }],
  },
  Truck: {
    tone: "main",
    pieces: [
      { d: "M56 40H71Q75 40 78 44L87 56Q89 59 89 62V72Q89 77 84 77H56z", color: "cream", marks: [["M65 48H71L78 58H65z", "blue"], [round(86, 68, 3.5), "gold"]] },
      { d: box(10, 25, 52, 52, 9), color: "tone", marks: [gleam(50, 9), shine("M18 39Q18 33 24 33"), [heart(36, 51, 0.32), "cream"]] },
      { d: round(29, 78, 8), color: "steel", lip: 3, rim: 2, marks: [[round(29, 77, 2.6), "steel.deep"]] },
      { d: round(71, 78, 8), color: "steel", lip: 3, rim: 2, marks: [[round(71, 77, 2.6), "steel.deep"]] },
    ],
  },
  Wallet: {
    tone: "brown",
    pieces: [
      { d: poly(spin([[24, 15], [72, 15], [72, 45], [24, 45]], -6), 4), color: "green", lip: 0, marks: [[round(48, 28, 6), "green.shade"]] },
      { d: box(11, 27, 76, 59, 13), color: "tone", marks: [["M20 37H72", "tone.light", { w: 3 }], under(box(60, 46, 30, 21, 9), 7)] },
      { d: box(60, 46, 30, 21, 9), color: "gold", lip: 4, marks: [[round(71, 55, 3.5), "gold.deep"]] },
    ],
  },
  Cash: {
    tone: "green", tilt: -8,
    pieces: [
      { d: box(20, 22, 69, 40, 8), color: "tone", marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.35 }], under(note)] },
      { d: note, color: "tone", marks: [[box(17, 41, 60, 23, 5), "tone.light", { alpha: 0.65 }], [round(47, 52.5, 11.5), "tone.shade"], [star(47, 53, 8.5), "cream"], [round(24.5, 52.5, 3) + round(69.5, 52.5, 3), "tone.shade"]] },
    ],
  },
  Store: {
    tone: "red",
    pieces: [
      { d: box(17, 36, 66, 51, 7), color: "cream", marks: [["M0 30H100V60H0z", "cream.shade"], [box(27, 61, 19, 30, 4), "brown"], [round(41, 75, 1.8), "gold"], [box(53, 61, 21, 14, 3), "blue"], ["M56 71L63 64", "white", { w: 2.5, alpha: 0.8 }]] },
      { d: `M22 13H78Q83 13 84 18L90 45${"a8 8 0 0 1-16 0".repeat(5)}L16 18Q17 13 22 13z`, color: "tone", lip: 5, marks: [shine("M21.5 29L23.5 21", 4)] },
      { d: "M33 13H44L42 45a8 8 0 0 1-16 0z", color: "cream", lip: 5, rim: 0, inside: true },
      { d: "M56 13H67L74 45a8 8 0 0 1-16 0z", color: "cream", lip: 5, rim: 0, inside: true },
    ],
  },
  GoldBar: {
    tone: "gold",
    pieces: [{ d: poly([[29, 26], [71, 26], [89, 76], [11, 76]], 7), color: "tone", lip: 8, marks: [[poly([[29, 20], [71, 20], [77, 41], [23, 41]]), "tone.light", { alpha: 0.85 }], [poly([[29, 47], [71, 47], [75, 62], [25, 62]], 3), "tone.shade", { alpha: 0.6 }], [star(50, 54.5, 7), "cream"], dot(33, 32, 2)] }],
  },
  Voucher: {
    tone: "pink", tilt: -8,
    pieces: [
      { d: box(14, 25, 73, 51, 10), color: "tone", marks: [["M35 10V90", "cream", { w: 9 }], ["M52 62H76", "white", { w: 5, alpha: 0.9 }], [heart(69, 43, 0.22), "white"], under("M35 46C29 34 17 35 19 44C20 51 28 50 35 48C42 50 50 51 51 44C53 35 41 34 35 46z", 7)] },
      { d: "M35 46C29 34 17 35 19 44C20 51 28 50 35 48C42 50 50 51 51 44C53 35 41 34 35 46z", color: "gold", lip: 3, rim: 2, inside: true },
    ],
  },
  // Answers
  Check: { tone: "green", pieces: [{ d: bar([[19, 52], [41, 73], [81, 28]], 20, 6), color: "tone", marks: [shine("M66 34L76 23", 4)] }] },
  Cross: { tone: "red", pieces: [{ d: poly(spin(cross.map(([x, y]) => [50 + (x - 50) * 1.04, 50 + (y - 50) * 1.04] as Point), 45), 6), color: "tone", marks: [shine("M24 29L29 24"), shine("M66 31L70 27", 4)] }] },
  Plus: { tone: "blue", pieces: [{ d: poly(cross, 7), color: "tone", marks: [shine("M46 27V23Q46 21 48 21"), shine("M22 50V47Q22 46 24 46")] }] },
  Minus: { tone: "orange", pieces: [{ d: box(13, 37, 74, 26, 9), color: "tone", marks: [shine("M21 48Q21 45 25 45H34")] }] },
  Info: { tone: "blue", pieces: [{ d: round(50, 50, 37), color: "tone", marks: [gleam(62, 14), shine("M21 46Q24 29 38 22"), [round(50, 30, 6.5), "white"], [box(43.5, 42, 13, 30, 6), "white"]] }] },
  Question: { tone: "lilac", pieces: [{ d: round(50, 50, 37), color: "tone", marks: [gleam(66, 12), shine("M20 46Q22 32 31 25"), ["M38.5 38Q39 26 50 26Q62 26 62 37Q62 45 50 50V54", "white", { w: 10.5 }], [round(50, 69, 6), "white"]] }] },
  Warning: { tone: "gold", pieces: [{ d: poly([[50, 7], [94, 85], [6, 85]], 15), color: "tone", marks: [gleam(66, 10), shine("M29 58L39 40"), [box(44, 34, 12, 26, 6), "ink"], [round(50, 69, 6), "ink"]] }] },
  // Fun
  Heart: { tone: "red", pieces: [{ d: heart(50, 51, 1), color: "tone", lip: 7, marks: [gleam(76, 10, 0.18), shine("M22 41Q22 27 33 25", 5.5), dot(24.5, 51, 2.8)] }] },
  Star: { tone: "gold", tilt: 6, pieces: [{ d: star(50, 54, 42, 23, 8), color: "tone", lip: 5, marks: [...facets(50, 54, 42, 23), shine("M45 31L41 41Q40 43 38 43"), dot(29, 44.5, 2.2)] }] },
  Crown: {
    tone: "gold", tilt: -4,
    pieces: [
      { d: round(18, 32, 5.5) + round(82, 32, 5.5) + round(50, 17, 6.5), color: "red", lip: 3, rim: 2 },
      { d: poly([[16, 33, 3], [34, 50, 3], [50, 18, 5], [66, 50, 3], [84, 33, 3], [78, 82, 8], [22, 82, 8]]), color: "tone", marks: [["M0 66H100", "tone.shade", { w: 3.5 }], [round(50, 55, 7), "red"], [round(48, 53, 2.2), "white"], [round(31, 58, 4.5) + round(69, 58, 4.5), "blue"], shine("M22 45L24 54", 4)] },
    ],
  },
  Trophy: {
    tone: "gold",
    pieces: [
      { d: arc(28, 34, 13, 8, 80, 280) , color: "tone", lip: 3 },
      { d: arc(72, 34, 13, 8, -100, 100), color: "tone", lip: 3 },
      { d: poly([[43, 56], [57, 56], [60, 78], [40, 78]]), color: "tone", lip: 0, marks: [["M0 50H100V68H0z", "tone.shade"]] },
      { d: box(29, 73, 42, 14, 5), color: "brown", lip: 5 },
      { d: "M24 20Q24 14 30 14H70Q76 14 76 20V37C76 54 64 65 50 65C36 65 24 54 24 37z", color: "tone", marks: [[star(50, 38, 14), "cream"], shine("M31 37V24Q31 21 35 21")] },
    ],
  },
  Medal: {
    tone: "gold",
    pieces: [
      { d: poly([[20, 11], [40, 11], [61, 48], [44, 55]], 3), color: "red", lip: 0 },
      { d: poly([[80, 11], [60, 11], [39, 48], [56, 55]], 3), color: "red", lip: 0, marks: [["M0 0H100V100H0z", "red.shade", { alpha: 0.35 }]] },
      { d: gear(50, 62, 27, 23.5, 12, 3, 0.55), color: "tone" },
      { d: round(50, 60.5, 17), color: "tone", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.8 }], [round(50, 63, 16.5), "tone"], [star(50, 62, 12.5), "cream"]] },
    ],
  },
  Flame: {
    tone: "red",
    pieces: [
      { d: "M53 11Q56 10 57 13C61 27 81 38 82 61C82 78 68 88 50 88C32 88 18 78 18 60C18 49 24 43 28 34Q30 31 33 33C37 36 39 40 40 44C47 37 52 26 53 11z", color: "tone", marks: [shine("M27 58Q27 52 31 46")] },
      { d: "M50 84C38 84 32 76 32 67C32 57 42 53 48 43Q50 40 53 43C60 50 68 57 68 68C68 77 61 84 50 84z", color: "gold", lip: 4, inside: true },
      { d: "M50 83C44 83 41 79 41 74C41 68 47 66 50 60C55 65 59 69 59 74C59 79 56 83 50 83z", color: "cream", lip: 0, rim: 0, inside: true },
    ],
  },
  Bolt: { tone: "gold", tilt: 4, pieces: [{ d: poly([[36, 12], [68, 12], [57, 38], [80, 38], [36, 90], [45, 56], [22, 56]], 5), color: "tone", marks: [[poly([[60, 38], [90, 38], [36, 92], [45, 56]]), "tone.shade", { alpha: 0.45 }], shine("M34 43L42 22")] }] },
  Chest: {
    tone: "red",
    pieces: [
      { d: "M13 52V37Q13 17 33 17H67Q87 17 87 37V52z", color: "tone", lip: 0, marks: [["M13 33H87", "tone.shade", { w: 3 }]] },
      { d: box(13, 47, 74, 39, 8), color: "tone", marks: [["M0 40H100V60H0z", "tone.shade"]] },
      { d: "M20 50H32V86H20zM68 50H80V86H68z", color: "gold", lip: 7, rim: 2, inside: true },
      { d: "M13 52V37Q13 17 33 17H67Q87 17 87 37V52z", color: "tone", lip: 0, rim: 0, inside: true, marks: [["M13 33H87", "tone.shade", { w: 3 }], ["M20 10H32V60H20zM68 10H80V60H68z", "gold"], ["M20 10H24V60H20zM68 10H72V60H68z", "gold.light"], shine("M39 24H52", 4)] },
      { d: box(11, 44, 78, 12, 4), color: "gold", lip: 4 },
      { d: box(40, 41, 20, 24, 6), color: "gold", lip: 5, marks: [[round(50, 50, 3.5), "gold.deep"], ["M50 50V55", "gold.deep", { w: 3 }]] },
    ],
  },
  Potion: {
    tone: "lilac", tilt: 8,
    pieces: [
      { d: box(38, 11, 24, 16, 5), color: "brown", lip: 4 },
      { d: "M39 24H61V37A27 27 0 1 1 39 37z", color: "ice", lip: 4 },
      { d: "M28.5 61Q39 55 50 61T71.5 61A21.5 21.5 0 0 1 28.5 61z", color: "tone", lip: 4, rim: 0, inside: true, marks: [[round(43, 70, 3.5) + round(56, 74, 2.5) + round(57, 66, 2), "tone.light"]] },
      { d: box(35, 24, 30, 8, 4), color: "ice", lip: 3 },
    ],
  },
  Balloon: {
    tone: "pink",
    pieces: [
      { d: "M48 76C40 80 60 84 52 90L49 89C54 84 36 82 46 75z", color: "brown", lip: 0, rim: 0 },
      { d: poly([[50, 66], [59, 79], [41, 79]], 3), color: "tone", lip: 3, rim: 0 },
      { d: "M50 11C68 11 80 24 80 41C80 58 64 72 50 72C36 72 20 58 20 41C20 24 32 11 50 11z", color: "tone", marks: [shine("M29 41Q29 26 41 21", 6), dot(31, 51, 3)] },
    ],
  },
  Rocket: {
    tone: "red", tilt: 40,
    pieces: [
      { d: "M38 74H62C64 84 56 90 50 95C44 90 36 84 38 74z", color: "gold", lip: 0, marks: [["M44 74H56C57 80 53 84 50 87C47 84 43 80 44 74z", "cream"]] },
      { d: poly([[36, 44], [20, 60], [20, 76], [37, 70]], 5), color: "tone", lip: 5 },
      { d: poly([[64, 44], [80, 60], [80, 76], [63, 70]], 5), color: "tone", lip: 5 },
      { d: "M47 7Q50 4 53 7C66 19 71 34 71 49C71 60 68 69 64 76Q63 78 60 78H40Q37 78 36 76C32 69 29 60 29 49C29 34 34 19 47 7z", color: "cream", marks: [["M0 0H100V25Q50 36 0 25z", "tone"], ["M36 20Q41 13 45 10", "tone.light", { w: 4 }]] },
      { d: round(50, 47, 11.5), color: "steel", lip: 3, inside: true },
      { d: round(50, 46.5, 7), color: "blue", lip: 0, rim: 0, inside: true, marks: [[round(47.5, 44, 2.2), "white"]] },
    ],
  },
  Dice: { tone: "red", tilt: 10, pieces: [{ d: box(17, 16, 66, 69, 15), color: "cream", lip: 10, rim: 2, marks: [[round(35, 32, 6) + round(65, 32, 6) + round(50, 45.5, 6) + round(35, 59, 6) + round(65, 59, 6), "tone"]] }] },
  Smile: { tone: "gold", pieces: [{ d: round(50, 50, 37), color: "tone", marks: [shine("M21 42Q25 28 38 21"), ...face(50, 48, 1.35)] }] },
  // Food
  Mango: {
    tone: "gold",
    pieces: [
      { d: bar([[55, 30], [51, 16]], 8, 3), color: "brown", lip: 0, rim: 2 },
      { d: "M56 25C76 24 88 42 85 60C82 79 66 88 51 84C38 81 35 71 23 66C12 61 10 48 18 38C27 28 41 25 56 25z", color: "tone", lip: 7, marks: [["M85 40C80 70 60 82 40 74L50 100H100V30z", "orange", { alpha: 0.6 }], shine("M23 49Q25 38 37 35", 5), dot(26, 58, 2.6)] },
      { d: "M55 26C57 11 73 7 86 14Q88 15 86 18C79 30 66 33 55 26z", color: "green", lip: 4, marks: [["M60 24Q69 21 78 16", "green.shade", { w: 2.5 }]] },
    ],
  },
  Strawberry: {
    tone: "red",
    pieces: [
      { d: "M50 28C62 20 85 25 85 46C85 67 62 88 50 88C38 88 15 67 15 46C15 25 38 20 50 28z", color: "tone", marks: [["M34 50V52.5M50 46V48.5M66 50V52.5M42 62V64.5M58 62V64.5M50 74V76", "gold.light", { w: 4.5 }], shine("M23 47Q23 39 28 35")] },
      { d: poly([[50, 40], [41, 32], [28, 37], [31, 27], [18, 20], [37, 18], [50, 9], [63, 18], [82, 20], [69, 27], [72, 37], [59, 32]], 3), color: "green", lip: 4 },
    ],
  },
  Watermelon: {
    tone: "red", tilt: -14,
    pieces: [
      { d: "M17 33H89Q92 33 92 36A39 39 0 0 1 14 36Q14 33 17 33z", color: "green", lip: 5 },
      { d: "M20.5 33H85.5A32.5 32.5 0 0 1 20.5 33z", color: "cream", lip: 0, rim: 0, inside: true },
      { d: "M25 33H81A28 28 0 0 1 25 33z", color: "tone", lip: 0, inside: true, marks: [["M39 41.5V43.5M53 39.5V41.5M67 41.5V43.5M46 51V53M60 51V53", "ink", { w: 4.5 }]] },
    ],
  },
  IceCream: {
    tone: "pink",
    pieces: [
      { d: poly([[28, 50], [72, 50], [54, 89], [46, 89]], 4), color: "tan", lip: 0, marks: [["M27 64L48 42M34 80L72 42M42 94L76 58M73 64L52 42M66 80L28 42M58 94L24 58", "tan.shade", { w: 3 }]] },
      { d: "M25 40a25 25 0 0 1 50 0Q80 44 78 50Q73 58 65.5 54Q61 62 54 55.5Q48 63 40.5 55.5Q33 60 27.5 54.5Q19 52 25 40z", color: "tone", marks: [["M43 30L46 27M60 36L63 38M48 43L51 44M61 26L62 23", "white", { w: 3.5 }], shine("M32 39Q33 29.5 40 25")] },
      { d: round(50, 17, 7), color: "red", lip: 3, rim: 2 },
    ],
  },
  Cake: {
    tone: "pink",
    pieces: [
      { d: "M50 10C54.5 15 57.5 18 57.5 22.5a7.5 7.5 0 0 1-15 0C42.5 18 45.5 15 50 10z", color: "gold", lip: 3, rim: 0, marks: [[round(50, 23.5, 3), "cream"]] },
      { d: box(44, 29, 12, 18, 3), color: "blue", lip: 0, marks: [["M40 39L60 32", "white", { w: 3 }]] },
      { d: box(17, 42, 66, 44, 9), color: "tan", marks: [["M0 67H100", "cream", { w: 6 }]] },
      { d: "M17 52Q17 40 29 40H71Q83 40 83 52V59a6.6 6.6 0 0 1-13.2 0a6.6 6.6 0 0 0-13.2 0V62a6.6 6.6 0 0 1-13.2 0V59a6.6 6.6 0 0 0-13.2 0a6.6 6.6 0 0 1-13.2 0z", color: "tone", lip: 3, inside: true, marks: [shine("M24 51Q24 47 29 47H35", 4)] },
      { d: box(10, 80, 80, 9, 4.5), color: "ice", lip: 4 },
    ],
  },
  Cookie: {
    tone: "tan",
    pieces: [{
      d: "M55 13.5A37 37 0 1 0 86.5 46Q78 49 73 42Q64 44 62 35Q51 30 55 13.5z", color: "tone",
      marks: [[round(35, 36, 6) + round(56, 53, 6.5) + round(32, 59, 5) + round(52, 73, 5) + round(74, 62, 4.5) + round(47, 24, 3), "brown.deep"], [round(33.5, 34, 1.8) + round(54, 51, 2) + round(30.5, 57.5, 1.5), "brown"], shine("M20 45Q22 34 29 28", 4)],
    }],
  },
  Coffee: {
    tone: "main",
    pieces: [
      { d: heart(43, 21, 0.3), color: "pink", lip: 3, rim: 2 },
      { d: arc(70, 57, 14, 8.5, -90, 90), color: "tone", lip: 4 },
      { d: "M14 42H72V67Q72 87 52 87H34Q14 87 14 67z", color: "tone", marks: [...face(43, 63, 1)] },
      { d: round(43, 42, 29, 8), color: "cream", lip: 0, rim: 0, marks: [[round(43, 43, 23, 5.2), "brown"]] },
    ],
  },
  Boba: {
    tone: "tan", tilt: 5,
    pieces: [
      { d: bar([[54, 32], [60, 13]], 10, 3), color: "pink", lip: 0 },
      { d: poly([[23, 32], [77, 32], [70, 88], [30, 88]], 9), color: "ice" },
      { d: poly([[27, 45], [73, 45], [68, 85], [32, 85]], 6), color: "tone", lip: 4, rim: 0, inside: true, marks: [[round(39, 78, 4.5) + round(50, 80, 4.5) + round(61, 78, 4.5) + round(44.5, 70.5, 4) + round(56, 71, 4), "brown.deep"], ...face(50, 56, 0.8)] },
      { d: box(17, 26, 66, 14, 7), color: "pink", lip: 4, marks: [shine("M25 32H36", 3.5)] },
    ],
  },
  Snacks: {
    tone: "orange", tilt: 6,
    pieces: [{
      d: "M22 13L27 17L33 13L39 17L45 13L50 17L55 13L61 17L67 13L73 17L78 13C76 38 76 62 79 87L73 83L67 87L61 83L55 87L50 83L45 87L39 83L33 87L27 83L21 87C24 62 24 38 22 13z", color: "tone", lip: 0,
      marks: [["M10 22H90M10 78H90", "tone.shade", { w: 3 }], [round(50, 50, 19), "cream"], [round(50, 50, 13, 10), "gold"], [round(46, 48, 1.6) + round(54, 52, 1.6) + round(51, 46, 1.2), "gold.deep"], shine("M31 32V46", 4)],
    }],
  },
  Tumbler: {
    tone: "green", tilt: -5,
    pieces: [
      { d: bar([[57, 30], [61, 14]], 8, 3), color: "pink", lip: 0, rim: 2 },
      { d: poly([[27, 32], [73, 32], [66, 88], [34, 88]], 8), color: "tone", marks: [[box(20, 49, 60, 16, 0), "cream"], [heart(50, 57.5, 0.16), "red"], shine("M34 41L34.5 45", 4)] },
      { d: box(21, 26, 58, 12, 6), color: "steel", lip: 4, marks: [shine("M29 31H39", 3)] },
    ],
  },
  // Animals
  Kitty: {
    tone: "orange",
    pieces: [{
      d: "M17 26Q16 11 28 16L42 24H58L72 16Q84 11 83 26V54C83 75 68 86 50 86C32 86 17 75 17 54z", color: "tone",
      marks: [["M24 32L25 22L35 28z", "pink", { w: 3 }], [poly([[25, 22], [36, 28], [25, 36]], 3) + poly([[75, 22], [64, 28], [75, 36]], 3), "pink"], ["M43 27V34M50 27V37M57 27V34", "tone.shade", { w: 4.5 }], [round(50, 66, 17, 12), "cream"], ...face(50, 54, 1.2)],
    }],
  },
  Bunny: {
    tone: "cream",
    pieces: [
      { d: round(35, 31, 11, 20.5), color: "tone", lip: 0, marks: [[round(35.5, 31, 5.5, 14), "pink"]] },
      { d: round(65, 31, 11, 20.5), color: "tone", lip: 0, marks: [[round(64.5, 31, 5.5, 14), "pink"]] },
      { d: "M50 38C71 38 84 49 84 64C84 80 69 88 50 88C31 88 16 80 16 64C16 49 29 38 50 38z", color: "tone", marks: [...face(50, 61, 1.2), [round(50, 64, 3.2, 2.4), "pink.shade"]] },
    ],
  },
  Puppy: {
    tone: "tan",
    pieces: [
      { d: "M50 15C70 15 82 28 82 48V56C82 76 69 86 50 86C31 86 18 76 18 56V48C18 28 30 15 50 15z", color: "tone", marks: [["M50 0H100V56C80 60 60 54 58 40C57 30 52 20 50 0z", "cream"], [round(50, 68, 18, 13), "cream"], [round(35, 49, 4.3, 5.5) + round(65, 49, 4.3, 5.5), "ink"], [round(33.5, 47, 1.7) + round(63.5, 47, 1.7), "white"], [round(50, 60, 6.5, 4.8), "ink"], ["M50 63V68M42 68Q46 73.5 50 68Q54 73.5 58 68", "ink", { w: 3 }], [round(26, 60, 4.5, 3) + round(74, 60, 4.5, 3), "red", { alpha: 0.5 }]] },
      { d: "M35 17Q28 11 20 18C11 27 8 44 11 54Q14 63 22 60C30 56 30 42 36 29Q39 21 35 17z", color: "brown" },
      { d: "M65 17Q72 11 80 18C89 27 92 44 89 54Q86 63 78 60C70 56 70 42 64 29Q61 21 65 17z", color: "brown" },
    ],
  },
  Bear: {
    tone: "brown",
    pieces: [
      { d: round(23, 27, 13), color: "tone", lip: 0, marks: [[round(24, 29, 6.5), "tan"]] },
      { d: round(77, 27, 13), color: "tone", lip: 0, marks: [[round(76, 29, 6.5), "tan"]] },
      { d: "M50 17C72 17 86 32 86 53C86 74 71 86 50 86C29 86 14 74 14 53C14 32 28 17 50 17z", color: "tone", marks: [[round(50, 65, 17, 12.5), "tan.light"], [round(33, 48, 4.3, 5.5) + round(67, 48, 4.3, 5.5), "ink"], [round(31.5, 46, 1.7) + round(65.5, 46, 1.7), "white"], [round(50, 59, 6, 4.5), "ink"], ["M43 67Q50 74 57 67", "ink", { w: 3.2 }], [round(25, 60, 4.8, 3.2) + round(75, 60, 4.8, 3.2), "red", { alpha: 0.55 }], shine("M25 39Q29 28 38 24", 4)] },
    ],
  },
  Chick: {
    tone: "gold",
    pieces: [
      { d: box(34, 80, 12, 9, 4) + box(54, 80, 12, 9, 4), color: "orange", lip: 3, rim: 0 },
      { d: poly([[50, 28], [38, 15], [47, 16], [51, 10], [55, 16], [63, 15]], 2), color: "tone", lip: 0, rim: 0 },
      { d: "M18 53C10 55 9 66 14 72C18 75 25 72 27 66z", color: "tone", lip: 4 },
      { d: "M82 53C90 55 91 66 86 72C82 75 75 72 73 66z", color: "tone", lip: 4 },
      { d: "M50 20C70 20 83 36 83 56C83 74 70 85 50 85C30 85 17 74 17 56C17 36 30 20 50 20z", color: "tone", marks: [[round(50, 74, 19, 14), "tone.light", { alpha: 0.7 }], [round(34, 46, 4.3, 5.5) + round(66, 46, 4.3, 5.5), "ink"], [round(32.5, 44, 1.7) + round(64.5, 44, 1.7), "white"], [round(27, 56, 4.8, 3.2) + round(73, 56, 4.8, 3.2), "red", { alpha: 0.5 }], shine("M27 41Q30 32 38 27.5", 4)] },
      { d: poly([[39, 51], [50, 47], [61, 51], [50, 62]], 4), color: "orange", lip: 4, rim: 2, inside: true },
    ],
  },
  Frog: {
    tone: "green",
    pieces: [
      { d: round(28, 29, 15) , color: "tone", lip: 0 },
      { d: round(72, 29, 15), color: "tone", lip: 0 },
      { d: "M50 28C75 28 90 42 90 59C90 77 72 86 50 86C28 86 10 77 10 59C10 42 25 28 50 28z", color: "tone", marks: [[round(50, 82, 27, 16), "tone.light", { alpha: 0.75 }], ["M30 57Q50 72 70 57", "ink", { w: 3.6 }], [round(22, 58, 5.2, 3.5) + round(78, 58, 5.2, 3.5), "pink", { alpha: 0.85 }], [round(46, 47, 1.5) + round(54, 47, 1.5), "tone.shade"]] },
      { d: round(28, 30, 9.5), color: "cream", lip: 0, rim: 0, inside: true, marks: [[round(29, 31, 6), "ink"], [round(27, 28.5, 2.2), "white"]] },
      { d: round(72, 30, 9.5), color: "cream", lip: 0, rim: 0, inside: true, marks: [[round(71, 31, 6), "ink"], [round(69, 28.5, 2.2), "white"]] },
    ],
  },
  Paw: {
    tone: "brown",
    pieces: [
      { d: round(22, 46, 9.5, 12), color: "tone", lip: 4 }, { d: round(40, 26, 10, 13), color: "tone", lip: 4 },
      { d: round(62, 26, 10, 13), color: "tone", lip: 4 }, { d: round(79, 46, 9.5, 12), color: "tone", lip: 4 },
      { d: "M50 45C64 45 76 60 76 72C76 82 67 85 60 82Q50 78 40 82C33 85 24 82 24 72C24 60 36 45 50 45z", color: "tone", marks: [shine("M34 66Q36 58 43 54")] },
    ],
  },
  // Outside
  Leaf: { tone: "green", pieces: [{ d: "M20 88Q14 88 16 82C17 78 19 74 21 71C11 42 32 13 81 13Q87 13 87 19C88 66 60 87 30 79C28 82 25 86 24 87z", color: "tone", marks: [["M22 80C34 62 48 48 68 34M44 55L45 40M37 63L54 64", "tone.shade", { w: 4 }], shine("M28 53Q29 36 44 28")] }] },
  Cloud: { tone: "ice", pieces: [{ d: "M30 80A19 19 0 0 1 25 43A25 25 0 0 1 72 36A22.5 22.5 0 0 1 70 80z", color: "tone", marks: [["M28 42Q32 26 46 25", "white", { w: 5 }], ...face(50, 58, 1)] }] },
  Sun: {
    tone: "gold",
    pieces: [
      { d: gear(50, 50, 39, 27, 10, 5, 0.42), color: "orange", lip: 4, rim: 2 },
      { d: round(50, 49, 26), color: "tone", marks: [shine("M31 42Q34 32 42 29", 4), ...face(50, 49, 1)] },
    ],
  },
  Moon: {
    tone: "lilac", tilt: -8,
    pieces: [
      { d: "M55 13Q61 12 58 18C44 38 58 66 82 64Q88 64 85 69C77 81 65 87 52 87C31 87 14 71 14 50C14 30 31 14 55 13z", color: "tone", marks: [shine("M22 51Q22 35 34 27", 5), [round(38, 66, 5, 4) + round(56, 76, 4, 3) + round(33, 49, 3), "tone.shade", { alpha: 0.6 }]] },
      { d: star(72, 34, 15), color: "gold", lip: 3, rim: 2 },
    ],
  },
  Flower: {
    tone: "pink", tilt: 6,
    pieces: [
      { d: petals(50, 52, 5, 19.5, 15.2), color: "tone", marks: [["M50 52V29M50 52L72 45M50 52L64 71M50 52L36 71M50 52L28 45", "tone.shade", { w: 5, alpha: 0.45 }], shine("M41 25Q43 20 48 18.5", 4)] },
      { d: round(50, 51, 16), color: "gold", lip: 4, inside: true, marks: [...face(50, 50, 0.7)] },
    ],
  },
  Tree: {
    tone: "green",
    pieces: [
      { d: "M41 58H59V80Q59 83 64 84Q67 89 61 89H39Q33 89 36 84Q41 83 41 80z", color: "brown", lip: 4 },
      { d: "M27 71A17.5 17.5 0 0 1 17 41A19 19 0 0 1 34 20A21 21 0 0 1 69 21A19 19 0 0 1 84 43A17 17 0 0 1 73 71z", color: "tone", lip: 8, marks: [[round(36, 48, 5) + round(56, 36, 5) + round(66, 54, 5), "red"], [round(34.5, 46.5, 1.6) + round(54.5, 34.5, 1.6) + round(64.5, 52.5, 1.6), "white"], shine("M25 40Q27 30 36 27")] },
    ],
  },
  Rainbow: {
    tone: "red",
    pieces: [
      { d: "M10 72V60a40 40 0 0 1 80 0V72H66V60a16 16 0 0 0-32 0V72z", color: "tone", lip: 0, marks: [["M18.5 76V60a31.5 31.5 0 0 1 63 0V76", "gold", { w: 7 }], ["M24.5 76V60a25.5 25.5 0 0 1 51 0V76", "green", { w: 7 }], ["M30.5 76V60a19.5 19.5 0 0 1 39 0V76", "blue", { w: 7 }]] },
      { d: puff(28, 82), color: "ice", lip: 5 },
      { d: puff(72, 82), color: "ice", lip: 5 },
    ],
  },
  Umbrella: {
    tone: "lilac", tilt: 10,
    pieces: [
      { d: box(46, 10, 8, 14, 4), color: "brown", lip: 0, rim: 0 },
      { d: "M46 44H54.5V77a12.5 12.5 0 0 1-25 0a4.25 4.25 0 0 1 8.5 0a4 4 0 0 0 8 0z", color: "brown", lip: 0, rim: 2 },
      { d: "M12 55Q9 55 10 51C13 30 29 15 50 15C71 15 87 30 90 51Q91 55 88 55Q76 45 64 54Q50 44 36 54Q24 45 12 55z", color: "tone", marks: [["M50 13Q32 30 36 56Q50 44 64 56Q68 30 50 13z", "tone.light", { alpha: 0.6 }], shine("M18 42Q22 31 31 25", 4.5)] },
    ],
  },
  // Party
  Popcorn: {
    tone: "red",
    pieces: [
      { d: "M20 48A13 13 0 0 1 22 25A14 14 0 0 1 45 17A14 14 0 0 1 70 21A13.5 13.5 0 0 1 80 48z", color: "cream", lip: 0, marks: [["M30 35Q34 28 40 33M50 26Q56 20 61 27M62 38Q67 32 73 37M45 40Q50 35 55 40", "cream.shade", { w: 3.8 }], under("M24 42H76", 9)] },
      { d: poly([[17, 43], [83, 43], [75, 88], [25, 88]], 7), color: "tone", marks: [[poly([[31, 40], [43, 40], [45, 90], [36.5, 90]]) + poly([[57, 40], [69, 40], [63.5, 90], [55, 90]]), "cream"], ["M0 40H100V48H0z", "ink", { alpha: 0.12 }], shine("M25 55L27 65", 4)] },
    ],
  },
  Marshmallow: {
    tone: "cream", tilt: 8,
    pieces: [
      { d: bar([[50, 52], [50, 90]], 8, 4), color: "brown", lip: 0, rim: 2 },
      { d: "M22 28Q22 14 50 14Q78 14 78 28V56Q78 70 50 70Q22 70 22 56z", color: "tone", marks: [["M78 24V60Q78 72 50 72L62 60Q70 40 66 20z", "tan", { alpha: 0.45 }], [round(50, 27, 24, 9), "white"], ...face(50, 48, 1.05)] },
    ],
  },
  Pot: {
    tone: "green",
    pieces: [
      { d: ring(19, 55, 8.5, 3.5) + ring(81, 55, 8.5, 3.5), color: "cream", lip: 0, rim: 2 },
      { d: "M18 42H82V66Q82 88 60 88H40Q18 88 18 66z", color: "tone", marks: [[heart(50, 65, 0.32), "cream"], shine("M26 54V63", 5)] },
      { d: box(13, 37, 74, 11, 5.5), color: "cream", lip: 4 },
      { d: "M20 38C22 25 34 19 50 19C66 19 78 25 80 38z", color: "tone", lip: 4, marks: [shine("M30 31Q35 26 43 25", 4)] },
      { d: round(50, 17.5, 7), color: "orange", lip: 3, rim: 2 },
    ],
  },
  Campfire: {
    tone: "orange",
    pieces: [
      { d: "M53 13C57 26 74 35 74 54C74 69 65 78 50 78C35 78 26 69 26 54C26 45 31 40 35 33Q37 30 39 33C41 36 43 39 44 42C49 35 51 26 49 15Q51 10 53 13z", color: "tone", lip: 0, marks: [shine("M32 53Q32 47 35 43"), under(bar([[17, 73], [83, 83]], 12.5, 6)), under(bar([[83, 73], [17, 83]], 12.5, 6))] },
      { d: "M50 78C40 78 35 71 35 63C35 54 44 50 48 41Q50 38 52 41C59 48 65 54 65 64C65 72 60 78 50 78z", color: "gold", lip: 0, inside: true, marks: [["M50 78C45 78 42 74 42 69C42 64 47 62 50 57C54 61 58 65 58 70C58 75 55 78 50 78z", "cream"], under(bar([[17, 73], [83, 83]], 12.5, 6)), under(bar([[83, 73], [17, 83]], 12.5, 6))] },
      { d: bar([[17, 73], [83, 83]], 12.5, 6), color: "brown", lip: 4, marks: [under(bar([[83, 73], [17, 83]], 12.5, 6))] },
      { d: bar([[83, 73], [17, 83]], 12.5, 6), color: "brown", lip: 4, marks: [[round(18.5, 81.8, 3.2), "tan"]] },
    ],
  },
  Clap: {
    tone: "gold",
    pieces: [
      { d: bar([[31, 22], [27, 11]], 7, 3) + bar([[46, 18], [47, 11]], 7, 3) + bar([[61, 21], [66, 12]], 7, 3), color: "blue", lip: 0, rim: 0 },
      { d: hand(61, 58, 0.72, 30, -1).d, color: "tone", lip: 4, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.35 }], ...hand(61, 58, 0.72, 30, -1).lines, under(hand(42, 59, 0.72, 24, -1).d, 8)] },
      { d: hand(42, 59, 0.72, 24, -1).d, color: "tone", lip: 4, marks: [...hand(42, 59, 0.72, 24, -1).lines] },
    ],
  },
  Wave: {
    tone: "gold",
    pieces: [
      { d: arc(50, 52, 35, 7, 188, 212) + arc(50, 54, 36, 7, -14, 12), color: "blue", lip: 0, rim: 0 },
      { d: hand(50, 53, 0.76, 14).d, color: "tone", marks: [...hand(50, 53, 0.76, 14).lines, shine("M46 71Q51 77 58 75", 3.5)] },
    ],
  },
  PartyPopper: {
    tone: "gold",
    pieces: [
      { d: poly([[12, 88, 5], [32, 34, 3], [66, 68, 3]]), color: "tone", marks: [["M20 60L40 80M29 38L61 70", "red", { w: 7 }], shine("M31 47L28 55", 3.5)] },
      { d: bar([[32, 34], [66, 68]], 11, 5), color: "orange", lip: 3 },
      { d: star(74, 26, 13), color: "red", lip: 3, rim: 2 },
      { d: round(47, 19, 6), color: "blue", lip: 0, rim: 2 },
      { d: round(83, 52, 6), color: "green", lip: 0, rim: 2 },
      { d: "M50 45Q46 34 55 31Q61 29 59 22L65 20Q69 32 58 36Q53 38 56 43z", color: "lilac", lip: 0, rim: 0 },
      { d: bar([[68, 47], [73, 43]], 8, 3), color: "pink", lip: 0, rim: 0 },
    ],
  },
  Invite: {
    tone: "orange",
    pieces: [
      { d: poly([[13, 50], [50, 21], [87, 50], [87, 70], [13, 70]], 6), color: "tone", lip: 0, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.7 }], under(box(23, 11, 54, 60, 7), 8)] },
      { d: box(23, 11, 54, 60, 7), color: "cream", lip: 0, marks: [[heart(50, 34, 0.4), "red"], under(envelope, 8)] },
      { d: envelope, color: "tone", marks: [["M15 85L38 65M85 85L62 65", "tone.shade", { w: 3.5 }], shine("M20 63L27 67", 3.5)] },
    ],
  },
  Door: {
    tone: "green",
    pieces: [
      { d: box(19, 10, 62, 79, 8), color: "brown", lip: 4 },
      { d: box(27, 18, 46, 68, 4), color: "tone", lip: 0, inside: true, marks: [[box(35, 26, 30, 25, 6), "cream"], [heart(50, 39, 0.24), "red"], [box(35, 58, 30, 21, 5), "tone.shade", { alpha: 0.7 }], [round(66.5, 55, 3.6), "gold"]] },
    ],
  },
  Seat: {
    tone: "red",
    pieces: [
      { d: box(20, 72, 12, 16, 4) + box(68, 72, 12, 16, 4), color: "brown", lip: 3, rim: 2 },
      { d: "M23 62V32Q23 13 42 13H58Q77 13 77 32V62z", color: "tone", lip: 0, marks: [[heart(50, 34, 0.3), "tone.light"], shine("M32 32Q32 22 41 21"), under(box(20, 52, 60, 25, 9), 8)] },
      { d: box(20, 52, 60, 25, 9), color: "tone", marks: [["M0 40H100V57H0z", "tone.light", { alpha: 0.45 }]] },
      { d: box(10, 42, 17, 38, 8), color: "tone", marks: [shine("M16 54V50", 3.5)] },
      { d: box(73, 42, 17, 38, 8), color: "tone", marks: [shine("M79 54V50", 3.5)] },
    ],
  },
  Curtain: {
    tone: "red",
    pieces: [
      { d: box(14, 18, 72, 69, 7), color: "cream", marks: [["M0 72H100V100H0z", "tan"], [star(50, 51, 14), "gold"]] },
      { d: "M14 24H43C43 48 36 64 21 70V87H14z", color: "tone", lip: 0, inside: true, marks: [["M25 24C25 46 23 58 18 68M34 24C34 44 30 56 22 66", "tone.shade", { w: 3.5 }]] },
      { d: "M86 24H57C57 48 64 64 79 70V87H86z", color: "tone", lip: 0, inside: true, marks: [["M75 24C75 46 77 58 82 68M66 24C66 44 70 56 78 66", "tone.shade", { w: 3.5 }]] },
      { d: `M10 17Q10 11 16 11H84Q90 11 90 17V28${"a10 9 0 0 1-20 0".repeat(4)}z`, color: "gold", lip: 4, marks: [shine("M18 19H30", 3.5)] },
    ],
  },
  Wand: {
    tone: "gold",
    pieces: [
      { d: bar([[16, 86], [58, 44]], 13, 5), color: "lilac", marks: [["M12 78L26 92M40 50L54 64", "cream", { w: 9 }]] },
      { d: star(63, 37, 26), color: "tone", marks: [...facets(63, 37, 26, 13.5), shine("M56 30L54 34", 3.5)] },
      { d: star(28, 24, 9) + star(83, 72, 8), color: "pink", lip: 2, rim: 0 },
    ],
  },
  MysteryBox: {
    tone: "lilac",
    pieces: [
      { d: box(18, 42, 64, 46, 9), color: "tone", marks: [["M0 40H100V53H0z", "tone.shade"], ["M41 64Q41 56.5 50 56.5Q59 56.5 59 63Q59 68.5 50 72", "cream", { w: 6.5 }], [round(50, 80.5, 3.4), "cream"]] },
      { d: poly([[14, 32], [86, 27], [88, 42], [15, 48]], 5), color: "tone", lip: 4, marks: [shine("M22 39L34 38", 3.5)] },
      { d: star(47, 18.5, 8) + star(71, 15.5, 5), color: "gold", lip: 0, rim: 0 },
    ],
  },
  // Dress up
  Shirt: {
    tone: "blue",
    pieces: [{
      d: poly([[35, 15], [65, 15], [90, 31], [80, 53], [71, 48], [71, 87], [29, 87], [29, 48], [20, 53], [10, 31]], 6), color: "tone",
      marks: [[round(50, 13, 13, 10), "tone.deep"], [heart(59, 45, 0.2), "cream"], ["M29 40V52M71 40V52", "tone.shade", { w: 3 }], shine("M20 33L30 27", 4)],
    }],
  },
  Pants: {
    tone: "blue",
    pieces: [{
      d: poly([[24, 13], [76, 13], [83, 87], [57, 87], [50, 44, 3], [43, 87], [17, 87]], 6), color: "tone",
      marks: [["M0 0H100V23H0z", "tone.shade"], [round(50, 18, 3), "gold"], ["M25 37Q36 36 36 23M75 37Q64 36 64 23M50 26V42", "tone.shade", { w: 3 }], ["M10 80H45M55 80H90", "tone.light", { w: 5 }], shine("M27 50L26 60", 4)],
    }],
  },
  Comb: {
    tone: "lilac", tilt: -16,
    pieces: [
      { d: [0, 1, 2, 3, 4, 5].map((i) => box(18 + i * 11.6, 44, 7, 31, 3)).join(""), color: "tone", lip: 4, rim: 0 },
      { d: box(14, 26, 72, 25, 9), color: "tone", marks: [[star(74, 37.5, 6.5), "gold"], shine("M23 35H40", 4)] },
    ],
  },
  Glasses: {
    tone: "pink", tilt: -6,
    pieces: [
      { d: arc(50, 49, 7, 7, 180, 360) + bar([[18, 48], [15, 37]], 7, 3) + bar([[82, 48], [85, 37]], 7, 3), color: "tone", lip: 0, rim: 0 },
      { d: ring(31.5, 54, 18, 10.5), color: "tone", lip: 4 },
      { d: ring(68.5, 54, 18, 10.5), color: "tone", lip: 4 },
      { d: round(31.5, 53.5, 11) + round(68.5, 53.5, 11), color: "ice", lip: 0, rim: 0, inside: true, marks: [["M27 50L32 46M28 57L37 49M64 50L69 46M65 57L74 49", "white", { w: 3.5 }]] },
    ],
  },
  PartyHat: {
    tone: "pink", tilt: 7,
    pieces: [
      { d: poly([[50, 20], [77, 80], [23, 80]], 6), color: "tone", lip: 0, marks: [["M20 63L64 32M22 88L80 49", "gold", { w: 7 }], shine("M44 42L38 55", 4)] },
      { d: box(16, 73, 68, 14, 7), color: "blue", lip: 4, marks: [shine("M24 79H34", 3)] },
      { d: gear(50, 22, 11, 8, 9, 2.5, 0.55), color: "gold", lip: 3, rim: 2 },
    ],
  },
  // Gadgets
  Tablet: {
    tone: "lilac", tilt: -5,
    pieces: [
      { d: box(12, 20, 76, 60, 11), color: "tone", marks: [[round(82, 48, 2.3), "tone.deep"]] },
      { d: box(20, 28, 57, 40, 5), color: "blue", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V46H0z", "blue.light", { alpha: 0.6 }], [round(64, 39, 6), "cream"], [poly([[34, 90], [60, 50], [95, 90]], 6), "green.shade"], [poly([[0, 90], [36, 44], [70, 90]], 6), "green"]] },
    ],
  },
  Laptop: {
    tone: "steel",
    pieces: [
      { d: box(19, 17, 62, 52, 8), color: "tone", lip: 0 },
      { d: box(26, 24, 48, 34, 4), color: "blue", lip: 0, rim: 0, inside: true, marks: [[heart(50, 40, 0.32), "white"], gleam(62, 8, 0.25)] },
      { d: poly([[17, 63], [83, 63], [90, 81], [10, 81]], 6), color: "tone", lip: 5, marks: [["M27 69H73", "tone.shade", { w: 3.5 }]] },
    ],
  },
  Tv: {
    tone: "steel",
    pieces: [
      { d: bar([[33, 70], [27, 84]], 9, 4) + bar([[67, 70], [73, 84]], 9, 4), color: "brown", lip: 0, rim: 2 },
      { d: box(10, 17, 80, 58, 10), color: "tone" },
      { d: box(17, 24, 66, 39, 5), color: "blue", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V44H0z", "blue.light", { alpha: 0.6 }], [round(67, 36, 6), "gold"], ["M0 60Q30 40 52 54T100 48V80H0z", "green"], gleam(48, 8, 0.25)] },
    ],
  },
  Earbuds: {
    tone: "green",
    pieces: [
      { d: box(17, 13, 66, 48, 17), color: "tone", lip: 0, marks: [[box(24, 20, 52, 60, 11), "tone.deep"]] },
      { d: "M28 34a9.5 9.5 0 0 1 19 0V56H37V43Q28 42 28 34z", color: "cream", lip: 0, rim: 2, inside: true, marks: [[round(35, 34, 3), "steel.shade"]] },
      { d: "M72 34a9.5 9.5 0 0 0-19 0V56H63V43Q72 42 72 34z", color: "cream", lip: 0, rim: 2, inside: true, marks: [[round(65, 34, 3), "steel.shade"]] },
      { d: box(14, 51, 72, 36, 16), color: "tone", marks: [[round(50, 66, 3.4), "tone.light"], shine("M24 62Q25 58.5 30 58.5", 3.5)] },
    ],
  },
  Watch: {
    tone: "orange",
    pieces: [
      { d: box(34, 11, 32, 78, 8), color: "tone", marks: [[round(50, 18, 2.2) + round(50, 79, 2.2), "tone.deep"]] },
      { d: box(74, 43, 9, 14, 4), color: "steel", lip: 0 },
      { d: box(22, 25, 56, 52, 16), color: "steel" },
      { d: box(29, 31, 42, 36, 10), color: "cream", lip: 0, rim: 0, inside: true, marks: [["M50 39V50L58 54", "ink", { w: 5 }]] },
    ],
  },
  Speaker: {
    tone: "lilac",
    pieces: [
      { d: arc(50, 26, 12.5, 7, 180, 360), color: "steel", lip: 0 },
      { d: box(23, 21, 54, 68, 13), color: "tone", marks: [gleam(76, 9)] },
      { d: round(50, 35, 8), color: "steel", lip: 0, rim: 0, inside: true, marks: [[round(50, 35, 3.5), "steel.deep"]] },
      { d: round(50, 61, 17), color: "steel", lip: 3, inside: true, marks: [[round(50, 60, 9.5), "steel.deep"], [round(47, 57, 2.6), "white", { alpha: 0.85 }]] },
    ],
  },
  PowerBank: {
    tone: "green",
    pieces: [
      { d: "M44 26V21a10 10 0 0 1 10-10H72Q84.5 11 84.5 25V43H77.5V25Q77.5 18 71 18H54Q51 18 51 21V26z", color: "steel", lip: 0, rim: 0 },
      { d: box(72.5, 40, 17, 19, 5), color: "steel", lip: 3, rim: 2 },
      { d: box(17, 25, 50, 63, 11), color: "tone", marks: [[poly([[45, 34], [31, 56], [40, 56], [37, 72], [53, 49], [43, 49]], 2), "gold.light"], [round(33, 78, 2.2) + round(42, 78, 2.2) + round(51, 78, 2.2), "white"], shine("M24 43V36Q24 33 27 33", 4)] },
    ],
  },
  // At home
  Fridge: {
    tone: "blue",
    pieces: [
      { d: box(29, 80, 10, 10, 3) + box(61, 80, 10, 10, 3), color: "steel", lip: 0, rim: 0 },
      { d: box(22, 10, 56, 76, 10), color: "tone", marks: [["M20 38H80", "tone.shade", { w: 4 }], ["M32 21V28M32 49V61", "white", { w: 5.5 }], [heart(58, 56, 0.18), "red"], [star(64, 24, 6), "gold"]] },
    ],
  },
  Washer: {
    tone: "ice",
    pieces: [
      { d: box(15, 12, 70, 76, 10), color: "tone", marks: [["M10 31H90", "tone.shade", { w: 3.5 }], [box(23, 19, 18, 6, 3), "blue"], [round(67, 22, 3.6), "orange"], [round(77, 22, 2.6), "green"]] },
      { d: round(50, 58, 22), color: "steel", lip: 3, inside: true },
      { d: round(50, 57, 15), color: "blue", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V56Q75 50 58 57T30 55T0 57z", "blue.light", { alpha: 0.7 }], [round(45, 63, 2.6) + round(55, 66, 2) + round(52, 48, 1.8), "white"], shine("M40 52Q42 47 46 46", 3)] },
    ],
  },
  Microwave: {
    tone: "red",
    pieces: [
      { d: box(20, 74, 12, 11, 3) + box(68, 74, 12, 11, 3), color: "steel", lip: 0, rim: 0 },
      { d: box(10, 20, 80, 61, 11), color: "tone", marks: [[box(70, 30, 13, 8, 3), "gold.light"], [round(76.5, 47, 3.4) + round(76.5, 58, 3.4), "cream"], shine("M18 32Q18 28 23 28", 4)] },
      { d: box(18, 30, 45, 34, 6), color: "gold", lip: 0, rim: 0, inside: true, marks: [["M0 0H100V100H0z", "gold.light", { alpha: 0.5 }], ["M29 54H52Q51 61 45 61H36Q30 61 29 54z", "blue"], ["M36 49Q33 45 36 41M45 49Q42 45 45 41", "white", { w: 3 }]] },
    ],
  },
  RiceCooker: {
    tone: "pink",
    pieces: [
      { d: box(10, 48, 14, 13, 5) + box(76, 48, 14, 13, 5), color: "steel", lip: 3, rim: 0 },
      { d: "M15 45H85V67Q85 87 65 87H35Q15 87 15 67z", color: "cream", marks: [...face(50, 65, 1.1)] },
      { d: "M15 46C15 27 31 20 50 20C69 20 85 27 85 46Q85 50 81 50H19Q15 50 15 46z", color: "tone", lip: 5, marks: [shine("M25 39Q28 31 38 28", 4)] },
      { d: box(38, 12, 24, 13, 6), color: "steel", lip: 4 },
    ],
  },
  AirFryer: {
    tone: "green",
    pieces: [
      { d: "M20 38Q20 11 50 11Q80 11 80 38V74Q80 88 66 88H34Q20 88 20 74z", color: "tone", marks: [[round(50, 28, 9), "cream"], ["M50 28L54 23", "ink", { w: 3.5 }], shine("M28 40Q28 27 36 21", 4)] },
      { d: box(27, 45, 46, 36, 9), color: "tone", lip: 0, inside: true, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.75 }]] },
      { d: box(36, 53, 28, 14, 6), color: "cream", lip: 5 },
    ],
  },
  CoffeeMachine: {
    tone: "red",
    pieces: [
      { d: box(56, 24, 28, 60, 7), color: "tone", lip: 0, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.5 }]] },
      { d: "M28 34H46L43 47H31z", color: "steel", lip: 3, rim: 0 },
      { d: box(14, 12, 72, 28, 9), color: "tone", marks: [[round(70, 24, 4), "gold"], [round(58, 24, 3) , "cream"], shine("M22 23Q22 20 26 20H34", 4)] },
      { d: box(12, 77, 76, 12, 5), color: "steel", lip: 4 },
      { d: "M23 57H51V67Q51 78 42 78H32Q23 78 23 67z", color: "cream", lip: 3, marks: [["M23 58H51", "brown", { w: 6 }]] },
    ],
  },
  RobotVacuum: {
    tone: "steel",
    pieces: [
      { d: "M10 50C10 34 28 24 50 24C72 24 90 34 90 50V62C90 77 72 86 50 86C28 86 10 77 10 62z", color: "tone", lip: 0, marks: [["M0 0H100V100H0z", "tone.shade", { alpha: 0.8 }], ["M8 70H92", "tone.deep", { w: 4, alpha: 0.5 }]] },
      { d: round(50, 48, 40, 24.5), color: "cream", lip: 0, marks: [...face(50, 52, 1.05)] },
      { d: round(50, 30, 14, 9), color: "blue", lip: 5 },
    ],
  },
  AirPurifier: {
    tone: "ice",
    pieces: [
      { d: box(26, 14, 48, 74, 17), color: "tone", marks: [["M37 50H63M37 59H63M37 68H63M37 77H63", "tone.shade", { w: 4 }], [round(50, 34, 9), "blue"], ["M46 38Q47 30 55 30Q55 38 46 38z", "white"]] },
      { d: leafAt(18, 42), color: "green", lip: 0, rim: 2 },
      { d: leafAt(80, 21), color: "green", lip: 0, rim: 2 },
    ],
  },
  Fan: {
    tone: "blue",
    pieces: [
      { d: box(45, 60, 10, 24, 3), color: "steel", lip: 0 },
      { d: box(27, 79, 46, 11, 5.5), color: "steel", lip: 4 },
      { d: round(50, 40, 29), color: "ice", lip: 4 },
      { d: petals(50, 39, 3, 6, 10.5), color: "tone", lip: 0, rim: 2, inside: true },
      { d: round(50, 39, 6), color: "gold", lip: 0, rim: 0, inside: true },
    ],
  },
  Blanket: {
    tone: "pink",
    pieces: [
      { d: box(14, 62, 72, 24, 11), color: "tone", marks: [["M28 60V90M50 60V90M72 60V90", "cream", { w: 5 }]] },
      { d: box(12, 42, 76, 25, 12), color: "tone", marks: [["M28 40V70M50 40V70M72 40V70", "cream", { w: 5 }], ["M10 65H90", "tone.deep", { w: 3, alpha: 0.6 }]] },
      { d: box(14, 21, 72, 26, 13), color: "tone", marks: [["M28 20V50M50 20V50M72 20V50M10 33H90", "cream", { w: 5 }], ["M10 45H90", "tone.deep", { w: 3, alpha: 0.6 }]] },
    ],
  },
  // Trips
  Suitcase: {
    tone: "blue",
    pieces: [
      { d: "M34 34V22Q34 12 44 12H56Q66 12 66 22V34H57V24Q57 21 54 21H46Q43 21 43 24V34z", color: "steel", lip: 0 },
      { d: box(20, 80, 12, 10, 4) + box(68, 80, 12, 10, 4), color: "steel", lip: 0, rim: 0 },
      { d: box(12, 29, 76, 55, 11), color: "tone", marks: [["M27 20V90M73 20V90", "brown", { w: 8 }], ["M27 50V54M73 50V54", "gold", { w: 9 }], [heart(50, 55, 0.34), "red"], shine("M38 38H48", 3.5)] },
    ],
  },
  Beach: {
    tone: "green",
    pieces: [
      { d: round(74, 27, 12), color: "gold", lip: 0, rim: 2 },
      { d: "M11 78C14 62 32 56 50 56C68 56 86 62 89 78Q90 87 80 87H20Q10 87 11 78z", color: "blue", lip: 4, marks: [["M22 74Q28 58 50 58T78 74Q64 80 50 77T22 74z", "gold.light"]] },
      { d: "M44 73C45 58 43 46 37 36L45 33C51 44 53 58 52 73z", color: "brown", lip: 0, rim: 2, marks: [["M42 46H56M43 57H57", "brown.shade", { w: 2.5 }]] },
      { d: "M42 36C31 28 17 30 12 41C22 37 27 39 31 44C35 40 38 39 42 40C48 38 53 41 57 47C60 38 58 31 50 28C54 22 53 15 46 10C41 17 41 24 42 30C36 22 28 17 20 20C28 24 33 29 42 36z", color: "tone", lip: 4, rim: 2 },
    ],
  },
  Motorbike: {
    tone: "red",
    pieces: [
      { d: ring(25, 73, 14, 5), color: "steel", lip: 0 },
      { d: ring(76, 73, 14, 5), color: "steel", lip: 0 },
      { d: bar([[76, 72], [64, 28]], 8, 3), color: "steel", lip: 0, rim: 2 },
      { d: "M11 62C11 50 18 45 28 45H44Q49 45 50 51L52 60H58Q63 60 62 55L57 32Q56 26 62 26H68Q72 26 73 31L78 53C81 66 72 74 62 74H42C42 64 35 57 25 57Q18 57 14 63Q11 65 11 62z", color: "tone", marks: [shine("M20 52Q23 50 29 50", 3.5)] },
      { d: box(17, 36, 34, 12, 6), color: "brown", lip: 4 },
      { d: bar([[56, 20], [74, 24]], 9, 4), color: "steel", lip: 0 },
      { d: round(75, 34, 6), color: "gold", lip: 0, rim: 2 },
    ],
  },
  Bicycle: {
    tone: "green",
    pieces: [
      { d: ring(28, 66, 17, 10), color: "steel", lip: 3, rim: 2 },
      { d: ring(72, 66, 17, 10), color: "steel", lip: 3, rim: 2 },
      { d: bar([[27, 66], [38, 38], [63, 38], [50, 66]], 7.5, 3), color: "tone", lip: 0, rim: 2 },
      { d: bar([[27, 66], [50, 66], [38, 38]], 7.5, 3), color: "tone", lip: 0, rim: 2 },
      { d: bar([[73, 66], [61, 25]], 7.5, 3), color: "tone", lip: 0, rim: 2 },
      { d: box(26, 26, 24, 10, 5), color: "brown", lip: 3 },
      { d: bar([[52, 23], [64, 21], [71, 27]], 8, 4), color: "brown", lip: 0, rim: 2 },
      { d: round(50, 66, 5.5), color: "gold", lip: 0, rim: 2 },
    ],
  },
  // Software
  Server: {
    tone: "lilac",
    pieces: [15, 38.5, 62].map((y) => ({ d: box(15, y, 70, 22, 7), color: "tone", lip: 4, rim: 3, marks: [[`M50 ${y + 9}H74`, "tone.deep", { w: 4.5 }], dot(27, y + 9, 3.6), [round(38, y + 9, 3.6), "green.light"]] })),
  },
  Database: {
    tone: "blue",
    pieces: [
      { d: "M17 26C17 18 32 13 50 13S83 18 83 26V74C83 82 68 87 50 87S17 82 17 74z", color: "tone", marks: [["M12 41C17 49 32 53 50 53S83 49 88 41M12 58C17 66 32 70 50 70S83 66 88 58", "ink", { w: 5 }], [round(50, 26, 33, 13), "ink", { w: 9 }], [round(50, 26, 33, 13), "tone.light"], shine("M31 25Q35 20 45 19.5", 3.5), dot(27, 45, 2.6), dot(27, 62, 2.6)] },
    ],
  },
  Chip: {
    tone: "green",
    pieces: [
      { d: [31, 50, 69].map((x) => box(x - 4.5, 11, 9, 78, 3) + box(11, x - 4.5, 78, 9, 3)).join(""), color: "gold", lip: 0, rim: 0 },
      { d: box(22, 22, 56, 56, 9), color: "tone", marks: [under(box(37, 36, 26, 26, 5), 7), [box(37, 36, 26, 26, 5), "ink"], [bolt(50, 49, 0.62), "gold"], shine("M31 41V34Q31 31 34 31H41", 3.5)] },
    ],
  },
  Queue: {
    tone: "orange",
    pieces: [
      { d: box(11, 66, 78, 20, 10), color: "steel", marks: [[round(23, 75, 4) + round(41, 75, 4) + round(59, 75, 4) + round(77, 75, 4), "steel.deep"]] },
      { d: box(13, 41, 23, 23, 5), color: "green", lip: 4, rim: 2, marks: [["M24.5 41V52", "green.light", { w: 6 }]] },
      { d: box(39, 41, 23, 23, 5), color: "blue", lip: 4, rim: 2, marks: [["M50.5 41V52", "blue.light", { w: 6 }]] },
      { d: box(65, 41, 23, 23, 5), color: "tone", lip: 4, rim: 2, marks: [["M76.5 41V52", "tone.light", { w: 6 }]] },
      { d: poly([[29, 18, 3], [58, 18, 3], [58, 11, 3], [75, 23, 3], [58, 35, 3], [58, 28, 3], [29, 28, 3]]), color: "main", lip: 3, rim: 2 },
    ],
  },
  Plug: {
    tone: "pink", tilt: 40,
    pieces: [
      { d: box(35, 9, 9, 24, 4) + box(56, 9, 9, 24, 4), color: "steel", lip: 0, rim: 2 },
      { d: box(45.5, 66, 9, 25, 4), color: "steel", lip: 0, rim: 2 },
      { d: "M24 33Q24 28 29 28H71Q76 28 76 33V44C76 60 66 71 50 71S24 60 24 44z", color: "tone", marks: [["M24 42H76", "tone.shade", { w: 4 }], shine("M34 35H44", 3.5)] },
    ],
  },
  Browser: {
    tone: "blue",
    pieces: [
      { d: box(11, 17, 78, 67, 11), color: "cream", marks: [[box(6, 6, 90, 32, 0), "tone"], ["M6 39H94", "ink", { w: 5 }], [round(23, 28, 3.8), "red"], [round(34, 28, 3.8), "gold"], [round(45, 28, 3.8), "green"], [heart(33, 59, 0.3), "pink"], ["M52 53H76M52 65H68", "cream.shade", { w: 6 }]] },
    ],
  },
  Container: {
    tone: "red",
    pieces: [
      { d: bar([[23, 38], [50, 15], [77, 38]], 6, 2), color: "steel", lip: 0, rim: 0 },
      { d: box(42, 9, 16, 13, 5), color: "gold", lip: 3, rim: 2 },
      { d: box(10, 36, 80, 47, 7), color: "tone", marks: [["M24 46V68M37 46V68M50 46V68M63 46V68M76 46V68", "tone.shade", { w: 5.5 }], shine("M18 43H28", 3)] },
    ],
  },
  Function: {
    tone: "main",
    pieces: [{ d: box(13, 13, 74, 74, 18), color: "tone", marks: [["M66 27C54 23 51 30 50 39L46 63C45 72 41 78 32 74M37 45H62", "white", { w: 8.5 }], shine("M21 34Q21 21 34 21", 3.5)] }],
  },
  Signpost: {
    tone: "green",
    pieces: [
      { d: box(45, 12, 10, 77, 4), color: "brown", lip: 0 },
      { d: poly([[24, 19, 5], [71, 19, 5], [87, 30.5, 4], [71, 42, 5], [24, 42, 5]]), color: "tone", lip: 4, rim: 3, marks: [["M36 29.5H64", "white", { w: 4.5, alpha: 0.9 }]] },
      { d: poly([[76, 47, 5], [29, 47, 5], [13, 58.5, 4], [29, 70, 5], [76, 70, 5]]), color: "gold", lip: 4, rim: 3, marks: [["M36 57.5H64", "white", { w: 4.5, alpha: 0.9 }]] },
    ],
  },
  Code: {
    tone: "main",
    pieces: [
      { d: bar([[33, 27], [14, 50], [33, 73]], 13, 5), color: "tone", lip: 4 },
      { d: bar([[67, 27], [86, 50], [67, 73]], 13, 5), color: "tone", lip: 4 },
      { d: bar([[58, 17], [42, 83]], 12, 5), color: "gold", lip: 4 },
    ],
  },
  Terminal: {
    tone: "steel",
    pieces: [
      { d: box(11, 16, 78, 68, 12), color: "tone", marks: [[box(20, 25, 60, 46, 6), "ink"], ["M31 38L41 47L31 56", "green", { w: 6.5 }], ["M49 57H64", "white", { w: 6 }]] },
    ],
  },
  Branch: {
    tone: "orange",
    pieces: [
      { d: "M23 24H33V52C35 47 42 45 49 45C60 45 65 42 65 33V28H75V33C75 49 65 55 50 55C38 55 33 59 33 68V76H23z", color: "steel", lip: 0, rim: 2 },
      { d: round(28, 23, 12.5), color: "tone", lip: 4, rim: 3, marks: [dot(24, 18.5, 2.6)] },
      { d: round(28, 76, 12.5), color: "tone", lip: 4, rim: 3, marks: [dot(24, 71.5, 2.6)] },
      { d: round(70, 25, 12.5), color: "green", lip: 4, rim: 3, marks: [dot(66, 20.5, 2.6)] },
    ],
  },
  Chart: {
    tone: "blue",
    pieces: [
      { d: box(17, 50, 18, 32, 5), color: "green", lip: 0 },
      { d: box(41, 34, 18, 48, 5), color: "gold", lip: 0 },
      { d: box(65, 15, 18, 67, 5), color: "tone", lip: 0, marks: [shine("M71 23V31", 3.5)] },
      { d: box(10, 76, 80, 12, 6), color: "brown", lip: 4, rim: 3 },
    ],
  },
  Robot: {
    tone: "steel",
    pieces: [
      { d: box(46.5, 18, 7, 16, 3), color: "steel", lip: 0, rim: 0 },
      { d: round(50, 16, 7), color: "red", lip: 2, rim: 2 },
      { d: box(9, 47, 14, 22, 6) + box(77, 47, 14, 22, 6), color: "tone", lip: 4, rim: 2 },
      { d: box(17, 30, 66, 56, 16), color: "tone", marks: [[box(26, 40, 48, 32, 12), "ink"], [round(39, 53, 4.5, 6) + round(61, 53, 4.5, 6), "blue.light"], ["M44 63Q50 67 56 63", "blue.light", { w: 3 }]] },
    ],
  },
  Bucket: {
    tone: "gold",
    pieces: [
      { d: "M24 36C24 5 76 5 76 36H68C68 16 32 16 32 36z", color: "steel", lip: 0, rim: 2 },
      { d: "M18 39H82L75 81Q74 88 67 88H33Q26 88 25 81z", color: "tone", marks: [["M20 62Q50 70 80 62", "tone.shade", { w: 5 }], shine("M33 52L35 60", 4)] },
      { d: box(11, 30, 78, 15, 7), color: "tone", lip: 4, marks: [shine("M21 36H33", 3)] },
    ],
  },
  Wall: {
    tone: "orange",
    pieces: [
      { d: box(11, 32, 78, 54, 6), color: "tone", marks: [["M6 49H94M6 66H94M37 32V49M63 32V49M24 49V66M50 49V66M76 49V66M37 66V90M63 66V90", "tone.deep", { w: 4 }]] },
      { d: "M50 11C58 21 66 27 66 38A16 16 0 0 1 34 38C34 31 38 28 41 23C43 28 45 29 47 28C50 24 49 17 50 11z", color: "red", lip: 0, rim: 2, marks: [["M50 32C55 37 58 40 57 45A7.5 7.5 0 0 1 42 45C42 40 47 38 50 32z", "gold"]] },
    ],
  },
} as const satisfies Record<string, Drawing>;

export type DrawingName = keyof typeof drawings;

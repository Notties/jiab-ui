/** The drawings of the cursors, on the same 100 by 100 board and with the same light, lip and outline as the color icons. */
import { paints, type Drawing, type Mark, type Paint, type Piece } from "../color-icons/icon";
import { bar, box, poly, ring, round, spin, type Point } from "../color-icons/shapes";
import type { CursorName } from "./cursor-names";

export type CursorLook = "chick" | "plain";
export interface CursorDrawing extends Drawing {
  /** The spot that points, on the board. */
  spot: readonly [x: number, y: number];
}

const shine = (d: string, w = 4): Mark => [d, "white", { w, alpha: 0.95 }];
const line = (d: string, w: number): Mark => [d, "ink", { w }];
const fit = (points: readonly Point[], x: number, y: number, s: number): Point[] => points.map(([px, py, r]) => [x + px * s, y + py * s, r && r * s]);

// the arrow, with its tip at 0 0
const arrowPoints: Point[] = [[0, 0, 7], [71, 27, 11], [39, 40, 7], [27, 72, 11]];
const arrow = (s: number, look: CursorLook): Piece => {
  const at = (x: number, y: number) => [11 + x * s, 11 + y * s] as const;
  const [[lx, ly], [rx, ry], [bx, by], [cx, cy], [dx, dy]] = [at(19, 28), at(33, 22), at(28, 32), at(14, 35), at(41, 25)];
  return {
    d: poly(fit(arrowPoints, 11, 11, s)),
    color: "tone",
    lip: 6 * s,
    marks: look === "chick"
      ? [
          [round(lx, ly, 3.9 * s, 4.7 * s) + round(rx, ry, 3.9 * s, 4.7 * s), "ink"],
          [round(lx - 1.2 * s, ly - 1.7 * s, 1.5 * s) + round(rx - 1.2 * s, ry - 1.7 * s, 1.5 * s), "white"],
          [round(cx, cy, 4 * s, 3 * s) + round(dx, dy, 4 * s, 3 * s), "red", { alpha: 0.5 }],
          [poly([[bx - 6 * s, by - 1 * s], [bx + 5 * s, by - 5 * s], [bx + 2.5 * s, by + 6 * s]], 2 * s), "orange"],
        ]
      : [shine(`M${11 + 10 * s} ${11 + 20 * s}L${11 + 17 * s} ${11 + 40 * s}`, 5 * s)],
  };
};

/** A small round sign at the bottom right of the arrow. */
const sign = (color: Paint, marks: readonly Mark[]): Piece => ({ d: round(70, 70, 19.5), color, lip: 4, rim: 2, marks });
const withSign = (look: CursorLook, piece: Piece): CursorDrawing => ({ tone: "gold", spot: [9, 9], pieces: [piece, arrow(0.8, look)] });

// the hands wear a cuff in the main color of the theme
const cuff = (x: number, y: number, w: number): Piece => ({ d: box(x, y, w, 15, 6.5), color: "main", lip: 4, rim: 2 });
const seams = (list: readonly (readonly [x: number, from: number, to: number])[]): Mark => [list.map(([x, a, b]) => `M${x} ${a}V${b}`).join(""), "tone.shade", { w: 3.6 }];

const pointing = (top: number): Point[] => [
  [30, 58, 2], [30, top, 8.5], [47, top, 8.5], [47, 37, 1], [47.6, 33, 6.5], [60, 33, 6.5], [60.4, 40, 1], [61, 37, 6.5], [73, 37, 6.5], [73.6, 45, 1], [74, 43, 6.5], [85, 43, 6.5],
  [85, 66, 14], [76, 84, 6], [37, 84, 6], [28, 74, 9], [12, 58, 6.5], [21, 47, 7],
];
const pointer: CursorDrawing = {
  tone: "gold", spot: [38.5, 9],
  pieces: [{ d: poly(pointing(11)), color: "tone", marks: [seams([[47.3, 40, 56], [60.4, 43, 57], [73.4, 48, 58]]), shine("M36.5 20V34")] }, cuff(33, 77, 48)],
};
/** The finger bends while the button is down, and the press pops a little. */
const pressed: CursorDrawing = {
  tone: "gold", spot: [38.5, 9],
  pieces: [
    { d: bar([[17, 25], [11, 18]], 6.5, 3) + bar([[60, 23], [66, 15]], 6.5, 3), color: "main", lip: 0, rim: 0 },
    { d: poly(pointing(21)), color: "tone", marks: [seams([[47.3, 40, 56], [60.4, 43, 57], [73.4, 48, 58]]), shine("M36.5 30V40")] }, cuff(33, 77, 48),
  ],
};
const open: Point[] = [
  [25, 56, 2], [25, 23, 6.5], [38, 23, 6.5], [38.4, 36, 1], [39, 13, 6.5], [51.5, 13, 6.5], [52, 34, 1], [52.6, 15, 6.5], [65, 15, 6.5], [65.4, 37, 1], [66, 25, 6.5], [78, 25, 6.5],
  [78, 64, 16], [70, 84, 8], [37, 84, 8], [24, 73, 9], [9, 56, 6.5], [18, 45, 7],
];
const hand: CursorDrawing = { tone: "gold", spot: [50, 50], pieces: [{ d: poly(open), color: "tone", marks: [seams([[38.2, 36, 53], [51.8, 34, 52], [65.2, 37, 53]]), shine("M31 31V42")] }, cuff(30, 77, 46)] };
const closed: Point[] = [
  [21, 58, 5], [21, 36, 7], [36, 33, 6.5], [36.4, 38, 1], [37, 29, 6.5], [50.5, 29, 6.5], [51, 36, 1], [51.5, 30, 6.5], [65, 30, 6.5], [65.4, 39, 1], [66, 35, 6.5], [79, 36, 6.5],
  [80, 64, 16], [71, 84, 8], [36, 84, 8], [23, 72, 9],
];
const fist: readonly Piece[] = [
  { d: poly(closed), color: "tone", marks: [seams([[36.2, 39, 50], [50.8, 37, 49], [65.2, 40, 50]]), ["M28 61H49Q56 61 56 67", "tone.shade", { w: 4 }], shine("M28 43V47")] }, cuff(30, 77, 46),
];
const no = (x: number, y: number, r: number, w: number): Mark[] => {
  const k = (r - w / 2) * Math.SQRT1_2;
  return [[`M${x - k} ${y - k}L${x + k} ${y + k}`, "white", { w }]];
};

// things that turn are drawn once and turned point by point, so the light always comes from the top left
const turned = (points: readonly Point[], degrees: number) => poly(spin(points, degrees));
const both: Point[] = [[8, 50, 5], [33, 27, 5], [33, 42, 1], [67, 42, 1], [67, 27, 5], [92, 50, 5], [67, 73, 5], [67, 58, 1], [33, 58, 1], [33, 73, 5]];
const one: Point[] = [[33, 41.5, 3], [59, 41.5, 1], [59, 26, 5], [87, 50, 5], [59, 74, 5], [59, 58.5, 1], [33, 58.5, 3]];
const wall: Point[] = [[12, 22, 5.5], [24, 22, 5.5], [24, 78, 5.5], [12, 78, 5.5]];
const heads: readonly Point[][] = [[[8, 50, 5], [31, 29, 5], [31, 71, 5]], [[92, 50, 5], [69, 71, 5], [69, 29, 5]]];
const post: Point[] = [[44, 14, 5.5], [56, 14, 5.5], [56, 86, 5.5], [44, 86, 5.5]];
const middle = [50, 50] as const;

const stretch = (degrees: number): CursorDrawing => ({ tone: "gold", spot: middle, pieces: [{ d: turned(both, degrees), color: "tone", lip: 5 }] });
const push = (degrees: number): CursorDrawing => {
  // a corner has less room than a side
  const at = (points: readonly Point[]) => turned(degrees % 90 ? fit(points, 8, 8, 0.84) : points, degrees);
  return { tone: "gold", spot: middle, pieces: [{ d: at(one), color: "tone", lip: 5 }, { d: at(wall), color: "main", lip: 4, rim: 2 }] };
};
const split = (degrees: number): CursorDrawing => ({ tone: "gold", spot: middle, pieces: [{ d: heads.map((p) => turned(p, degrees)).join(""), color: "tone", lip: 5 }, { d: turned(post, degrees), color: "main", lip: 4, rim: 2 }] });

const beam: Point[] = [[31, 11, 4], [69, 11, 4], [69, 21.5, 4], [55.5, 21.5, 2], [55.5, 78.5, 2], [69, 78.5, 4], [69, 89, 4], [31, 89, 4], [31, 78.5, 4], [44.5, 78.5, 2], [44.5, 21.5, 2], [31, 21.5, 4]];
const typing = (degrees: number): CursorDrawing => ({ tone: "gold", spot: middle, pieces: [{ d: turned(beam, degrees), color: "tone", lip: 4, rim: 2 }] });

const lens = (more: boolean): CursorDrawing => ({
  tone: "gold", spot: [42, 42],
  pieces: [
    { d: bar([[62, 62], [82, 82]], 17, 6), color: "main", marks: [shine("M66 74L69 77", 3)] },
    { d: round(42, 42, 23), color: "ice", inside: true, lip: 0, rim: 0, marks: [line(more ? "M42 32V52M32 42H52" : "M32 42H52", 7)] },
    { d: ring(42, 42, 32, 22), color: "tone", lip: 5 },
  ],
});

const cracked = "M16 58L27 49L38 58L50 49L62 58L73 49L84 58C84 78 71 90 50 90C29 90 16 78 16 58z";
const cap = "M27 32C28 18 38 9 50 9C62 9 72 18 73 32L65 26L57.5 33L50 26L42.5 33L35 26z";
const egg = (x: number, y: number, s: number): Piece => {
  const p = (dx: number, dy: number) => `${x + dx * s} ${y + dy * s}`;
  return {
    d: `M${p(0, -22)}C${p(11, -22)} ${p(18, -5)} ${p(18, 5)}C${p(18, 16)} ${p(10, 22)} ${p(0, 22)}C${p(-10, 22)} ${p(-18, 16)} ${p(-18, 5)}C${p(-18, -5)} ${p(-11, -22)} ${p(0, -22)}z`,
    color: "cream", lip: 4, rim: 2,
    marks: [[round(x - 7 * s, y - 3 * s, 4 * s) + round(x + 7 * s, y + 4 * s, 4.6 * s) + round(x + 3 * s, y - 13 * s, 3 * s) + round(x - 5 * s, y + 13 * s, 3.4 * s), "lilac"]],
  };
};

/** The drawing behind a cursor. `pressed` is the pointer while the mouse button is down. */
export function cursorDrawing(name: CursorName | "pressed", look: CursorLook = "chick", tone?: Paint): CursorDrawing {
  const drawing = draw(name, look);
  // cuffs and walls have the main color, so on a cursor in the main color they need another one
  return tone === "main" ? { ...drawing, pieces: drawing.pieces.map((p) => (p.color === "main" ? { ...p, color: "gold" } : p)) } : drawing;
}

function draw(name: CursorName | "pressed", look: CursorLook): CursorDrawing {
  switch (name) {
    case "default": return { tone: "gold", spot: [9, 9], pieces: [arrow(1.08, look)] };
    case "pointer": return pointer;
    case "pressed": return pressed;
    case "text": return typing(0);
    case "vertical-text": return typing(90);
    case "help": return withSign(look, sign("blue", [["M63.5 65Q64 58.5 70.5 58.5Q77 59 76.5 64.5Q76 68.5 70.5 70.5V73", "white", { w: 5 }], [round(70.5, 80, 3), "white"]]));
    case "context-menu": return withSign(look, { d: box(50, 50, 40, 41, 8), color: "cream", lip: 5, rim: 2, marks: [["M59 61H81", "main", { w: 6 }], ["M59 70H81M59 79H74", "cream.deep", { w: 5 }]] });
    case "progress": return withSign(look, egg(71, 69, 1));
    case "wait": return {
      tone: "gold", spot: middle,
      pieces: [
        { d: round(50, 44, 27, 26), color: "gold", lip: 0, marks: [[round(39, 43, 3.6, 4.6) + round(61, 43, 3.6, 4.6), "ink"], [round(37.8, 41.2, 1.4) + round(59.8, 41.2, 1.4), "white"], [round(31, 49, 4, 3) + round(69, 49, 4, 3), "red", { alpha: 0.5 }], [poly([[43.5, 46], [56.5, 46], [50, 54]], 2.5), "orange"]] },
        { d: cap, color: "cream", lip: 0, marks: [[round(43, 19, 3.6) + round(59, 23, 4), "lilac"]] },
        { d: cracked, color: "cream", marks: [[round(33, 69, 5) + round(56, 75, 6) + round(72, 65, 4), "lilac"]] },
      ],
    };
    case "copy": return withSign(look, sign("green", [["M70 61V79M61 70H79", "white", { w: 6.5 }]]));
    case "alias": return withSign(look, sign("lilac", [["M61 78Q61 67 74 67M69 60.5L76.5 67L69 73.5", "white", { w: 5.5 }]]));
    case "grab": return hand;
    case "grabbing": return { tone: "gold", spot: middle, pieces: fist };
    case "no-drop": return { tone: "gold", spot: middle, pieces: [...fist, { d: round(73, 27, 18), color: "red", lip: 4, rim: 2, marks: no(73, 27, 15, 6.5) }] };
    case "not-allowed": return { tone: "gold", spot: middle, pieces: [{ d: round(50, 50, 38), color: "red", marks: [[round(50, 49, 25.5), "white"], ["M31 30L69 68", "red", { w: 12 }]] }] };
    case "move": return {
      tone: "gold", spot: middle,
      pieces: [{ d: poly([0, 90, 180, 270].flatMap((a) => spin([[42.5, 42.5, 1], [42.5, 28, 1], [33, 28, 4.5], [50, 8, 4.5], [67, 28, 4.5], [57.5, 28, 1]], a))), color: "tone", lip: 5 }],
    };
    case "all-scroll": return {
      tone: "gold", spot: middle,
      pieces: [{ d: [0, 90, 180, 270].map((a) => turned([[50, 8, 4.5], [65, 26, 4.5], [35, 26, 4.5]], a)).join(""), color: "tone", lip: 5 }, { d: round(50, 50, 8.5), color: "main", lip: 4, rim: 2 }],
    };
    case "crosshair": return {
      tone: "gold", spot: middle,
      pieces: [{ d: [0, 90, 180, 270].map((a) => turned([[46, 8, 3.5], [54, 8, 3.5], [54, 39, 3.5], [46, 39, 3.5]], a)).join(""), color: "tone", lip: 2, rim: 1.5 }, { d: round(50, 50, 3), color: "main", lip: 0, rim: 0 }],
    };
    case "cell": return { tone: "gold", spot: middle, pieces: [{ d: poly([0, 90, 180, 270].flatMap((a): Point[] => spin([[39, 39, 2], [39, 14, 7], [61, 14, 7]], a))), color: "tone", marks: [shine("M46 22V30")] }] };
    case "zoom-in": return lens(true);
    case "zoom-out": return lens(false);
    case "col-resize": return split(0);
    case "row-resize": return split(90);
    case "ew-resize": return stretch(0);
    case "ns-resize": return stretch(90);
    case "nwse-resize": return stretch(45);
    case "nesw-resize": return stretch(-45);
    case "e-resize": return push(0);
    case "se-resize": return push(45);
    case "s-resize": return push(90);
    case "sw-resize": return push(135);
    case "w-resize": return push(180);
    case "nw-resize": return push(225);
    case "n-resize": return push(270);
    case "ne-resize": return push(315);
  }
}

const steps = { light: 1, shade: 2, deep: 3 } as const;

/**
 * The same picture as ColorIcon draws, as the text of an SVG file, because a cursor has to be a file.
 * A file does not know the theme, so `read` looks up its colors.
 */
export function cursorSvg({ pieces, tone: own }: Drawing, size: number, tone: Paint = own, read: (name: string) => string = () => "") {
  const color = (fill: string) => {
    const [name, step] = fill.split(".") as [string, keyof typeof steps | undefined];
    const found = name === "white" ? "#fff" : name === "ink" ? "var(--jiab-dark, #2d2240)" : paints[(name === "tone" ? tone : name) as Paint][step ? steps[step] : 0];
    return found.replace(/var\((--[\w-]+), (#\w+)\)/g, (_, key: string, fallback: string) => read(key).trim() || fallback);
  };
  const path = (d: string, rest: string) => `<path d="${d}" ${rest}/>`;
  const edge = (width: number, stroke: string) => `<g fill="${stroke}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round">${pieces.map((p, i) => (p.inside ? "" : `<use href="#p${i}"/>`)).join("")}</g>`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 100 100"><defs>`,
    ...pieces.map((p, i) => `${path(p.d, `id="p${i}" fill-rule="evenodd" clip-rule="evenodd"`)}<clipPath id="c${i}"><use href="#p${i}" clip-rule="evenodd"/></clipPath><clipPath id="f${i}"><use href="#p${i}" y="${-(p.lip ?? 6)}" clip-rule="evenodd"/></clipPath>`),
    "</defs>",
    edge(17, "#fff"),
    edge(10, color("ink")),
    ...pieces.map((p, i) => {
      const rim = p.rim ?? 3;
      const marks = p.marks?.map(([d, fill, o]) => path(d, `${o?.w ? `fill="none" stroke="${color(fill)}" stroke-width="${o.w}" stroke-linecap="round" stroke-linejoin="round"` : `fill="${color(fill)}" fill-rule="evenodd"`}${o?.alpha ? ` opacity="${o.alpha}"` : ""}`)) ?? [];
      return `<g clip-path="url(#c${i})"><use href="#p${i}" fill="${color(`${p.color}.shade`)}"/><g clip-path="url(#f${i})"><use href="#p${i}" fill="${color(rim ? `${p.color}.light` : p.color)}"/>${rim ? `<use href="#p${i}" x="${rim}" y="${rim}" fill="${color(p.color)}"/>` : ""}</g>${marks.join("")}</g>`;
    }),
    "</svg>",
  ].join("");
}

/** What goes into the CSS property `cursor`: the picture, the spot that points, and the browser's own one in case the picture cannot be used. */
export function cursorValue(name: CursorName | "pressed", size: number, { look, tone, read }: { look?: CursorLook; tone?: Paint; read?: (name: string) => string } = {}) {
  const drawing = cursorDrawing(name, look, tone);
  const [x, y] = drawing.spot.map((v) => Math.round((v * size) / 100));
  const file = cursorSvg(drawing, size, tone, read).replace(/[%#<>"]/g, (c) => (c === '"' ? "'" : encodeURIComponent(c)));
  return `url("data:image/svg+xml,${file}") ${x} ${y}, ${name === "pressed" ? "pointer" : name}`;
}

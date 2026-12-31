import type { Drawing } from "../color-icons/icon";
import { round } from "../color-icons/shapes";

/** The crack runs from side to side, and both halves of the shell share it. */
export const eggBottom: Drawing = {
  tone: "lilac",
  pieces: [{ d: "M20 55L30 46L40 55L50 46L60 55L70 46L80 55C80 76 68 88 50 88C32 88 20 76 20 55z", color: "cream", lip: 5, marks: [[round(33, 68, 4.6, 5.2) + round(53, 77, 5.4) + round(69, 66, 4, 4.6), "tone"]] }],
};
export const eggCap: Drawing = {
  tone: "lilac",
  pieces: [{ d: "M20 55C20 32 34 12 50 12C66 12 80 32 80 55L70 46L60 55L50 46L40 55L30 46z", color: "cream", lip: 0, marks: [[round(40, 38, 4.4, 5) + round(61, 31, 5, 5.6), "tone"]] }],
};
/** The same egg in one piece, painted all over. */
export const eggWhole: Drawing = {
  tone: "pink",
  pieces: [{ d: "M20 55C20 32 34 12 50 12C66 12 80 32 80 55C80 76 68 88 50 88C32 88 20 76 20 55z", color: "tone", lip: 6, marks: [[round(40, 38, 4.4, 5) + round(61, 31, 5, 5.6) + round(33, 66, 4.6, 5.2) + round(53, 74, 5.4) + round(69, 62, 4, 4.6), "cream", { alpha: 0.9 }]] }],
};
const painted = (drawing: Drawing): Drawing => ({ ...drawing, pieces: drawing.pieces.map((piece) => ({ ...piece, color: "tone" as const, marks: piece.marks?.map(([d]) => [d, "cream", { alpha: 0.9 }] as const) })) });
export const paintedBottom = painted(eggBottom);
export const paintedCap = painted(eggCap);

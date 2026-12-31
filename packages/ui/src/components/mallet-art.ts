import type { Drawing } from "../color-icons/icon";
import { box } from "../color-icons/shapes";

/** A toy hammer that squeaks, standing on its handle. */
export const mallet: Drawing = {
  tone: "red",
  pieces: [
    { d: box(43, 36, 14, 60, 7), color: "gold", lip: 0 },
    { d: box(10, 8, 18, 34, 7), color: "gold", lip: 4 },
    { d: box(72, 8, 18, 34, 7), color: "gold", lip: 4 },
    { d: box(25, 5, 50, 40, 9), color: "tone", lip: 6, marks: [[box(33, 12, 24, 6, 3), "white", { alpha: 0.7 }]] },
  ],
};

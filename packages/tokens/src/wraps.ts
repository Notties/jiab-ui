import type { Hex } from "./color";

/** Gift paper: a light edge, the face and the shade below. They stay the same in every theme, like real paper. */
export const wraps = {
  orange: { light: "#ffb986", face: "#f68b48", shade: "#cf6224" },
  rose: { light: "#f9b4bd", face: "#ea7f90", shade: "#c25870" },
  sunny: { light: "#fde2a0", face: "#f5c65c", shade: "#d39a37" },
  mint: { light: "#a6e0d1", face: "#5fb9a8", shade: "#37897e" },
  sky: { light: "#b3d6f6", face: "#74aae3", shade: "#4a7dbb" },
  grape: { light: "#cfc0f2", face: "#a28cdb", shade: "#735eae" },
  cream: { light: "#fffaf0", face: "#f6e5c7", shade: "#d8bb92" },
  kraft: { light: "#e6c39a", face: "#cda274", shade: "#a67a50" },
} as const satisfies Record<string, Record<"light" | "face" | "shade", Hex>>;

export type WrapName = keyof typeof wraps;
export const wrapNames = Object.keys(wraps) as WrapName[];

import type { Size } from "./map";

// signs above and below a letter take no room of their own
const marks = /[\u0300-\u036F\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g;
const letter = (char: string) => (/[A-ZMW@%]/.test(char) ? 11 : /[ilj.,:;!'|()]/.test(char) ? 5 : /[\u0E00-\u0E7F]/.test(char) ? 9.6 : char === " " ? 4.5 : 9.2);
/** About how wide bold words are, in sixteenths of an em. A little too wide rather than too narrow. */
export const wideOf = (text: string) => [...text.replace(marks, "")].reduce((sum, char) => sum + letter(char), 0);

type Pieces = readonly { piece: string; glue: boolean }[];
function linesOf(pieces: Pieces, most: number) {
  const lines = [0];
  for (const { piece, glue } of pieces) {
    const now = lines.at(-1)!;
    const next = now + (now && !glue ? 4.5 : 0) + wideOf(piece);
    if (now && next > most) lines.push(wideOf(piece));
    else lines[lines.length - 1] = next;
  }
  return lines;
}

/** The room that words need when they may not be wider than this. Lines are about as long as each other, so there is no empty room next to a short one. */
export function roomFor(text: string, most: number, line = 20): Size {
  // Thai has no spaces, so there a line can end nearly anywhere
  const pieces = text.split(" ").flatMap((word) => (wideOf(word) > most ? (word.match(/.{1,6}/gsu) ?? []).map((piece, i) => ({ piece, glue: i > 0 })) : { piece: word, glue: false }));
  let lines = linesOf(pieces, most);
  // where a Thai word ends is not known here, so those keep all of their room
  if (lines.length > 1 && !pieces.some(({ glue }) => glue)) {
    for (let less = Math.max(...lines) - 1; less > 0; less = Math.max(...lines) - 1) {
      const next = linesOf(pieces, less);
      if (next.length > lines.length || Math.max(...next) > less) break;
      lines = next;
    }
  }
  return { width: Math.ceil(Math.max(...lines)), height: lines.length * line };
}

/** Names on a card are a little larger than words on a road. */
const LARGER = 1.0625;
/** How wide words may get in a square that stands on its point, or nothing when they do not fit. Each line more leaves less room to the sides. */
export function roomInDiamond(text: string, side: number): number | undefined {
  for (let lines = 1; lines <= 5; lines++) {
    const most = side - 24 - lines * 20 * LARGER;
    if (most <= 0) return undefined;
    const room = roomFor(text, most / LARGER);
    if (room.height <= lines * 20 && room.width * LARGER <= most) return most;
  }
  return undefined;
}
/** The smallest one that all of these fit into, so that all questions are as large as each other. */
export function diamondFor(texts: readonly string[], least = 140, most = 240) {
  let side = least;
  while (side < most && texts.some((text) => roomInDiamond(text, side) === undefined)) side += 4;
  return side;
}

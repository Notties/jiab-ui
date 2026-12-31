/**
 * Turns text into a QR code: bytes, error correction level M (15% may be covered or dirty), all 40 sizes.
 * `qrMatrix` gives rows of squares, true for a dark one.
 */

/** Error correction bytes in one block, and how many blocks, for sizes 1 to 40. */
const EC_SIZE = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

/** The eight patterns that keep large plain areas away. */
export const masks: readonly ((row: number, column: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

// arithmetic in the field of 256 numbers that the error correction uses
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
export const times = (a: number, b: number) => (a && b ? EXP[LOG[a]! + LOG[b]!]! : 0);
export const power = (n: number) => EXP[n % 255]!;

function correction(data: readonly number[], size: number) {
  let rule = [1];
  for (let i = 0; i < size; i++) {
    const next = Array<number>(rule.length + 1).fill(0);
    rule.forEach((v, j) => {
      next[j]! ^= v;
      next[j + 1]! ^= times(v, power(i));
    });
    rule = next;
  }
  const rest = [...data, ...Array<number>(size).fill(0)];
  data.forEach((_, i) => {
    const lead = rest[i]!;
    if (lead) rule.forEach((v, j) => (rest[i + j]! ^= times(v, lead)));
  });
  return rest.slice(data.length);
}

const alignment = (version: number) => {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  return [6, ...Array.from({ length: count - 1 }, (_, i) => version * 4 + 10 - (count - 2 - i) * step)];
};

/** How many squares are left for data and error correction. */
const roomFor = (version: number) => {
  const count = version === 1 ? 0 : Math.floor(version / 7) + 2;
  const patterns = count ? (count * count - 3) * 25 - (count - 2) * 2 * 5 : 0;
  return (17 + version * 4) ** 2 - 3 * 64 - 31 - 2 * (1 + version * 4) - patterns - (version >= 7 ? 36 : 0);
};

/** Sizes of the blocks. The last ones hold one byte more. */
export function layout(version: number) {
  const total = Math.floor(roomFor(version) / 8);
  const [blocks, ec] = [BLOCKS[version - 1]!, EC_SIZE[version - 1]!];
  const data = total - blocks * ec;
  const small = Math.floor(data / blocks);
  return { ec, data, sizes: Array.from({ length: blocks }, (_, i) => small + (i >= blocks - (data % blocks) ? 1 : 0)) };
}

function codewords(bytes: Uint8Array, version: number) {
  const { ec, data, sizes } = layout(version);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >> i) & 1);
  };
  push(4, 4);
  push(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((byte) => push(byte, 8));
  push(0, Math.min(4, data * 8 - bits.length));
  while (bits.length % 8) bits.push(0);
  const words = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
  for (let i = 0; words.length < data; i++) words.push(i % 2 ? 0x11 : 0xec);

  let at = 0;
  const blocks = sizes.map((size) => words.slice(at, (at += size)));
  const extra = blocks.map((block) => correction(block, ec));
  const out: number[] = [];
  for (let i = 0; i < sizes.at(-1)!; i++) for (const block of blocks) if (i < block.length) out.push(block[i]!);
  for (let i = 0; i < ec; i++) for (const block of extra) out.push(block[i]!);
  return out;
}

/** The squares that never hold data, with the dark ones filled in. */
export function frame(version: number) {
  const size = 17 + version * 4;
  const dark = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const fixed = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const set = (r: number, c: number, on: boolean) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    dark[r]![c] = on;
    fixed[r]![c] = true;
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [r, c] of [[3, 3], [3, size - 4], [size - 4, 3]] as const)
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        const d = Math.max(Math.abs(x), Math.abs(y));
        set(r + y, c + x, d !== 2 && d !== 4);
      }
  const spots = alignment(version);
  for (const r of spots)
    for (const c of spots) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }
  if (version >= 7) {
    let rest = version;
    for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
    const bits = (version << 12) | rest;
    for (let i = 0; i < 18; i++) {
      const [a, b] = [size - 11 + (i % 3), Math.floor(i / 3)];
      set(a, b, ((bits >> i) & 1) === 1);
      set(b, a, ((bits >> i) & 1) === 1);
    }
  }
  return { size, dark, fixed, set };
}

/** Which mask was used, written twice next to the corners. */
function writeFormat(set: (r: number, c: number, on: boolean) => void, size: number, mask: number) {
  let rest = mask; // level M is 00
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  const bits = ((mask << 10) | rest) ^ 0x5412;
  const bit = (i: number) => ((bits >> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
  set(7, 8, bit(6));
  set(8, 8, bit(7));
  set(8, 7, bit(8));
  for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
  for (let i = 0; i < 8; i++) set(8, size - 1 - i, bit(i));
  for (let i = 8; i < 15; i++) set(size - 15 + i, 8, bit(i));
  set(size - 8, 8, true);
}

/** The way the data runs: up and down in pairs of columns, from the bottom right. */
export function* path(size: number, fixed: readonly (readonly boolean[])[]) {
  for (let right = size - 1, up = true; right >= 1; right -= 2, up = !up) {
    if (right === 6) right = 5;
    for (let i = 0; i < size; i++) {
      const row = up ? size - 1 - i : i;
      for (const column of [right, right - 1]) if (!fixed[row]![column]) yield [row, column] as const;
    }
  }
}

/** Lower is easier to scan. */
function penalty(dark: readonly (readonly boolean[])[]) {
  const size = dark.length;
  let score = 0;
  let count = 0;
  const lines = [...dark, ...dark.map((_, c) => dark.map((row) => row[c]!))];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    const text = line.map(Number).join("");
    for (const look of ["10111010000", "00001011101"]) for (let i = text.indexOf(look); i >= 0; i = text.indexOf(look, i + 1)) score += 40;
  }
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++) {
      if (dark[r]![c]) count++;
      if (r && c && dark[r]![c] === dark[r - 1]![c] && dark[r]![c] === dark[r]![c - 1] && dark[r]![c] === dark[r - 1]![c - 1]) score += 3;
    }
  return score + Math.floor(Math.abs((count * 20) / size ** 2 - 10)) * 10;
}

export function qrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  let version = 1;
  while (version <= 40 && layout(version).data * 8 < 4 + (version < 10 ? 8 : 16) + bytes.length * 8) version++;
  if (version > 40) throw new RangeError("This text is too long for a QR code");
  const words = codewords(bytes, version);
  let best: { score: number; dark: boolean[][] } | undefined;
  masks.forEach((mask, i) => {
    const { size, dark, fixed, set } = frame(version);
    // the format squares are taken before the data is laid down
    writeFormat(set, size, i);
    let at = 0;
    for (const [r, c] of path(size, fixed)) {
      const on = (((words[at >> 3] ?? 0) >> (7 - (at & 7))) & 1) === 1;
      dark[r]![c] = on !== mask(r, c);
      at++;
    }
    const score = penalty(dark);
    if (!best || score < best.score) best = { score, dark };
  });
  return best!.dark;
}

/** All dark squares as one SVG path, whole runs at a time. */
export function qrPath(matrix: readonly (readonly boolean[])[]) {
  let d = "";
  matrix.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      const from = x;
      while (row[x + 1]) x++;
      d += `M${from} ${y}h${x - from + 1}v1h-${x - from + 1}z`;
    }
  });
  return d;
}

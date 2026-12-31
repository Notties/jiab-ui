import { expect, test } from "bun:test";
import { frame, layout, masks, path, power, qrMatrix, qrPath, times } from "./qr";

/** Reads a code the way a phone does, and checks that every block of bytes is whole. */
function read(dark: boolean[][]) {
  const size = dark.length;
  const version = (size - 17) / 4;
  const format = [...Array(15).keys()].reduce((sum, i) => {
    const on = i < 6 ? dark[i]![8] : i === 6 ? dark[7]![8] : i === 7 ? dark[8]![8] : i === 8 ? dark[8]![7] : dark[8]![14 - i];
    return sum | (Number(on) << i);
  }, 0);
  const plain = format ^ 0x5412;
  expect(plain >> 13).toBe(0); // level M
  const mask = masks[(plain >> 10) & 7]!;
  const { fixed, set } = frame(version);
  for (let i = 0; i < 9; i++) for (const [r, c] of [[i, 8], [8, i]] as const) set(r, c, false);
  for (let i = 0; i < 8; i++) for (const [r, c] of [[8, size - 1 - i], [size - 1 - i, 8]] as const) set(r, c, false);
  const bits = [...path(size, fixed)].map(([r, c]) => Number(dark[r]![c] !== mask(r, c)));
  const { ec, data, sizes } = layout(version);
  const words = Array.from({ length: data + ec * sizes.length }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
  const blocks = sizes.map((): number[] => []);
  let at = 0;
  for (let i = 0; i < sizes.at(-1)!; i++) blocks.forEach((block, b) => i < sizes[b]! && block.push(words[at++]!));
  for (let i = 0; i < ec; i++) blocks.forEach((block) => block.push(words[at++]!));
  // a whole block divides evenly: every one of these sums is zero
  for (const block of blocks) for (let i = 0; i < ec; i++) expect(block.reduce((sum, v) => times(sum, power(i)) ^ v, 0)).toBe(0);
  const all = blocks.flatMap((block, b) => block.slice(0, sizes[b])).map((v) => v.toString(2).padStart(8, "0")).join("");
  const wide = version < 10 ? 8 : 16;
  expect(all.slice(0, 4)).toBe("0100");
  const length = parseInt(all.slice(4, 4 + wide), 2);
  return new TextDecoder().decode(Uint8Array.from({ length }, (_, i) => parseInt(all.slice(4 + wide + i * 8, 12 + wide + i * 8), 2)));
}

test("every size can be read back, in Thai too", () => {
  for (const text of ["", "CAMP-24", "https://example.com/join/LEAF-94", "งานปีใหม่ 🎁", ..."1234567".split("").map((n) => "party ".repeat(Number(n) ** 3))]) expect(read(qrMatrix(text))).toBe(text);
});

test("the known numbers of the standard", () => {
  // bytes that fit in level M, from the table in ISO 18004
  expect([1, 2, 7, 10, 25, 40].map((v) => layout(v).data)).toEqual([16, 28, 124, 216, 1000, 2334]);
  const size = (bytes: number) => (qrMatrix("a".repeat(bytes)).length - 17) / 4;
  expect([size(14), size(15), size(213), size(214), size(2331)]).toEqual([1, 2, 10, 11, 40]);
  expect(() => qrMatrix("a".repeat(2332))).toThrow("too long");
});

test("the path covers exactly the dark squares", () => {
  const matrix = qrMatrix("CAMP-24");
  const drawn = [...qrPath(matrix).matchAll(/h(\d+)v1/g)].reduce((sum, m) => sum + Number(m[1]), 0);
  expect(drawn).toBe(matrix.flat().filter(Boolean).length);
});

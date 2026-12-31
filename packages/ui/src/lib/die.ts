type Vector = readonly [x: number, y: number, z: number];

/** How a die lies: turned over by `x`, around by `y`, and askew by `lean`, in degrees. */
export interface DiePose {
  x: number;
  y: number;
  lean: number;
}

/** You look at it a little from above, so there is a side to see below the face. */
const TILT = 20;
/** The die goes from -50 to 50, and this much of every edge is round. */
export const ROUND = 23;

/** For each number: where its face looks, and what is right and down on it. Two that are opposite make seven. */
const faces: readonly (readonly [normal: Vector, right: Vector, down: Vector])[] = [
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]],
  [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 0, 0], [0, 0, -1]],
  [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
];

/** How far the die turns over and around, so that this number looks at you. */
export const turnsTo: Record<number, readonly [x: number, y: number]> = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };

const wave = (degrees: number) => [Math.sin((degrees * Math.PI) / 180), Math.cos((degrees * Math.PI) / 180)] as const;
const overX = ([x, y, z]: Vector, degrees: number): Vector => { const [s, c] = wave(degrees); return [x, y * c - z * s, y * s + z * c]; };
const aroundY = ([x, y, z]: Vector, degrees: number): Vector => { const [s, c] = wave(degrees); return [x * c + z * s, y, z * c - x * s]; };
const askewZ = ([x, y, z]: Vector, degrees: number): Vector => { const [s, c] = wave(degrees); return [x * c - y * s, x * s + y * c, z]; };
// no -0, or the server and the browser could write it differently
const text = (value: number) => String(Math.round(value * 100) / 100 + 0);

/**
 * A die with round edges, drawn flat. A body with round edges looks like its straight core with a thick round line around it,
 * so `core` needs a line of twice ROUND. `sides` holds a matrix for each face, or null when it looks away or is only a line.
 */
export function drawDie({ x, y, lean }: DiePose): { core: string; sides: readonly (string | null)[] } {
  const place = (v: Vector) => overX(askewZ(overX(aroundY(v, y), x), lean), TILT);
  const half = 50 - ROUND;
  let core = "";
  const sides = faces.map(([normal, right, down]) => {
    const [n, u, v] = [place(normal), place(right), place(down)];
    core += [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b], i) => `${i ? "L" : "M"}${text((n[0] + u[0] * a! + v[0] * b!) * half)} ${text((n[1] + u[1] * a! + v[1] * b!) * half)}`).join("") + "z";
    return n[2] > 0.09 ? `matrix(${[u[0], u[1], v[0], v[1], n[0] * 50, n[1] * 50].map(text).join(" ")})` : null;
  });
  return { core, sides };
}

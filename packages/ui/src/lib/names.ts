export interface AddNamesResult {
  names: string[];
  added: string[];
  /** Names that were already in, spelled the way they are in the list. */
  repeated: string[];
  /** How many did not fit under `max`. */
  left: number;
}

const tidy = (name: string, maxLength: number) => Array.from(name.trim().replace(/\s+/g, " ")).slice(0, maxLength).join("").trim();
const key = (name: string) => name.normalize("NFC").toLocaleLowerCase();

export const splitNames = (text: string) => text.split(/\s*[\n\r,;\t]+\s*/);
export const hasSeparator = (text: string) => /[\n\r,;\t]/.test(text);

/** Adds names to a list. Blank ones are dropped and the same name twice is kept once. */
export function addNames(current: readonly string[], incoming: readonly string[], options: { max?: number; maxLength?: number } = {}): AddNamesResult {
  const { max = Infinity, maxLength = 40 } = options;
  const names = [...current];
  const seen = new Map(names.map((n) => [key(n), n]));
  const added: string[] = [];
  const repeated: string[] = [];
  let left = 0;
  for (const raw of incoming) {
    const name = tidy(raw, maxLength);
    if (!name) continue;
    const known = seen.get(key(name));
    if (known !== undefined) repeated.push(known);
    else if (names.length >= max) left++;
    else {
      names.push(name);
      added.push(name);
      seen.set(key(name), name);
    }
  }
  return { names, added, repeated, left };
}

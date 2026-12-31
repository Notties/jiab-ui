/** Thai words get the Thai voice, font and room inside an English page. */
export const langOf = (text: unknown) => (typeof text === "string" && /[\u0E00-\u0E7F]/.test(text) ? "th" : undefined);

// a vowel with a tone mark on top of it, as in ที่ and น้ำ, or one that is tall by itself, as in โอ. Then a vowel below
const tall = /[\u0E31\u0E34-\u0E37\u0E47\u0E4D][\u0E48-\u0E4C]|[\u0E48-\u0E4B]\u0E33|[\u0E42-\u0E44]/;
const low = /[\u0E38-\u0E3A]/;
/** How far to lower one line of big Thai words, in em, so they stand as far from the top of a box as from the bottom. */
export const dropOf = (text: string) => (tall.test(text) && !low.test(text) ? 0.15 : 0);

import { chick, egg } from "./chick";
import { coats, tones, type Coat } from "./coats";
import { blinking, foot, friends, hats } from "./friends";
import { big, paint, small, sticker, type Layer } from "./paint";
import { props } from "./props";
import { cheers, things, type Thing } from "./things";

/** The coat, hat and head place of the six friends on the site. */
const portraits = {
  otter: { coat: "cocoa", hat: "straw" },
  elephant: { coat: "rose", hat: "flower" },
  kitty: { coat: "honey", hat: "leaf" },
  buffalo: { coat: "grape", hat: null },
  duck: { coat: "sunny", hat: "cone" },
  gecko: { coat: "mint", hat: null },
} as const satisfies Record<keyof typeof friends, { coat: Coat; hat: keyof typeof hats | null }>;

/** Where a hat sits on each friend: down by, and scale. The island reads it too. */
export const hatPlace: Record<keyof typeof friends, readonly [down: number, scale: number]> = { gecko: [-31, 0.72], kitty: [4, 0.78], duck: [8, 0.96], buffalo: [-5, 1], otter: [0, 1], elephant: [0, 1] };
const placeHat = ([down, scale]: readonly [number, number]) => `translate(200 ${116 + down}) scale(${scale}) translate(-200 -116)`;

export const inCoat = (svg: string, coat: Coat) => svg.replace(/\{([\w.]+)\}/g, (_, key: string) => tones(coat)[key as keyof ReturnType<typeof tones>]);
const file = (w: number, h: number, box: string, inner: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${inner}</svg>\n`;
const tilted = (t: Thing) => (t.tilt ? `rotate(${t.tilt} 50 50)` : undefined);

/** Stickers: a dark outline and a white edge, like the sticker look of the color icons. */
export function sitePictures(): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, thing] of Object.entries<Thing>(things)) out[name] = file(200, 200, "0 0 100 100", `<g transform="translate(1.5 .6) scale(.97)">${sticker([{ pieces: thing.pieces, size: small, transform: tilted(thing) }], `${name}-`, 3.5, 3)}</g>`);
  const portrait = (name: string, layers: readonly Layer[]) => file(420, 470, "0 0 420 470", `<g transform="translate(24 27) scale(.93)">${sticker(layers, `${name}-`, 10, 8)}</g>`);
  const feet = (color: "orange" | "coat") => [152, 248].map((x): Layer => ({ pieces: [foot(color)], size: big, transform: `translate(${x} 424)` }));
  for (const [name, { coat, hat }] of Object.entries(portraits)) {
    const kind = name as keyof typeof friends;
    const layers: Layer[] = [...feet(kind === "duck" ? "orange" : "coat"), { pieces: friends[kind], size: big }];
    if (hat) layers.push({ pieces: hats[hat], size: big, transform: placeHat(hatPlace[kind]) });
    out[name] = inCoat(portrait(name, layers), coat);
    out[`${name}-blink`] = inCoat(portrait(name, layers.map((l) => ({ ...l, pieces: blinking(l.pieces) }))), coat);
  }
  out.chick = portrait("chick", [...feet("orange"), { pieces: chick, size: big }]);
  out["chick-blink"] = portrait("chick", [...feet("orange"), { pieces: blinking(chick), size: big }]);
  for (const [half, pieces] of Object.entries(egg)) out[`egg-${half}`] = portrait(`egg-${half}`, [{ pieces, size: big }]);
  return out;
}

/** The island draws body, hat and feet on their own, so nothing here has a white edge. */
export const islandArt = () => ({
  coats: Object.fromEntries(coats.map((c) => [c, tones(c)])),
  friends: Object.fromEntries(Object.entries(friends).map(([name, pieces]) => [name, paint({ pieces, size: big }, "b")])),
  foot: { coat: paint({ pieces: [foot("coat")], size: big }, "f"), orange: paint({ pieces: [foot("orange")], size: big }, "f") },
  hats: Object.fromEntries(Object.entries(hats).map(([name, pieces]) => [name, paint({ pieces, size: big }, "h")])),
  hatPlace,
  cheers: Object.fromEntries(Object.entries(cheers).map(([name, layers]) => [name, layers.map((l, i) => paint({ size: small, ...l }, `c${i}-`)).join("")])),
  props: Object.fromEntries(
    Object.entries(props).map(([name, p]) => {
      const move = [p.scale && `scale(${p.scale})`, p.tilt && `rotate(${p.tilt} 50 50)`].filter(Boolean).join(" ");
      const shadow = p.shadow ? `<path d="${p.shadow}" fill="#26183c" opacity=".2"/>` : "";
      return [name, { w: p.w, h: p.h, s: shadow + paint({ pieces: p.pieces, size: p.size, transform: move || undefined }, "p") }];
    }),
  ),
});

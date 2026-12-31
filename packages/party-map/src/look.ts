import art from "./art.json";

export type FriendKind = keyof typeof art.friends;
export type Coat = keyof typeof art.coats;
export type Hat = keyof typeof art.hats | "none";
export type PropName = keyof typeof art.props;
export interface Look {
  friend: FriendKind;
  coat: Coat;
  hat: Hat;
}

export const friendKinds: readonly { value: FriendKind; label: string }[] = [
  { value: "otter", label: "Otter" }, { value: "buffalo", label: "Buffalo" }, { value: "kitty", label: "Kitty" },
  { value: "duck", label: "Duck" }, { value: "gecko", label: "Gecko" }, { value: "elephant", label: "Elephant" },
];
export const coats: readonly { value: Coat; label: string; color: string }[] = (
  [["cocoa", "Cocoa"], ["grape", "Grape"], ["honey", "Honey"], ["sunny", "Sunny"], ["mint", "Mint"], ["rose", "Rose"], ["sky", "Sky"], ["coral", "Coral"]] as const
).map(([value, label]) => ({ value, label, color: art.coats[value].coat }));
export const hats: readonly { value: Hat; label: string }[] = [
  { value: "none", label: "None" }, { value: "party", label: "Party" }, { value: "crown", label: "Crown" }, { value: "beanie", label: "Beanie" },
  { value: "straw", label: "Straw" }, { value: "leaf", label: "Leaf" }, { value: "cone", label: "Field" }, { value: "flower", label: "Flower" },
];
export const giftArt = ["gifta", "giftb", "giftc", "giftd", "gifte", "giftf"] as const satisfies readonly PropName[];
export type GiftArt = (typeof giftArt)[number];

/** 151 short names, so nobody shares one at 150 people. */
export const names =
  "Ploy Ton Mint Beam Fah Nut Gan Bank Pim Art Mew Golf Jane Tee May Bo Nan Arm Kwan Ice Earth Fern Gap Hong Jib Kaew Lek Mark Noon Oat Pang Pop Ann Ray Sai Tan Toey View Wan Yui Aom Bam Cherry Dew Eve Fay Gun Ink Jay Kim Lin Moss Neung Ohm Pear Ruj Som Tar Um Ake Bow Cream Da Ek Film Gus Hana Im Jeab Kong Lookpla Muk Mod Namo Opal Pete Prae Ple Rin Sun Tangmo Toon Up Wawa Wit Yim Yok Zen Kai Pla Tuk Oil Nok Bee Nice Jom Fang Nam Poom Tonkla Aim Atom Bell Best Boat Bua Champ Dao Dream Faii Fluke Frame Gift Guitar James Jan June Kan Kla Lily Mai Max Mind Mook Nam-oi New Nim Non Pan Peach Phai Pin Plai Pun Rung Saen Sand Sky Smile Tawan Thap Tong Tle Volt Win Yada Yo Zee Fon Mild Kaem".split(" ");

export const defaultLook: Look = { friend: "otter", coat: "cocoa", hat: "party" };
const at = <T,>(list: readonly T[], i: number) => list[((i % list.length) + list.length) % list.length]!;

/** Everybody gets a different mix of friend, coat and hat. */
export const lookOf = (i: number): Look => ({
  friend: at(friendKinds, i * 5 + 2).value,
  coat: at(coats, i * 3 + Math.floor(i / 6) + 1).value,
  hat: at(hats, i * 5 + Math.floor(i / 8)).value,
});
export const randomLook = (random: () => number = Math.random): Look => {
  const pick = <T,>(list: readonly { value: T }[]) => at(list, Math.floor(random() * list.length)).value;
  return { friend: pick(friendKinds), coat: pick(coats), hat: pick(hats) };
};
export const isLook = (v: unknown): v is Look => {
  const l = v as Partial<Look> | null;
  return !!l && friendKinds.some((f) => f.value === l.friend) && coats.some((c) => c.value === l.coat) && hats.some((h) => h.value === l.hat);
};
export const lookLabel = (l: Look) =>
  `${friendKinds.find((f) => f.value === l.friend)!.label}, color ${coats.find((c) => c.value === l.coat)!.label}, hat ${hats.find((h) => h.value === l.hat)!.label}`;

/** The art is drawn once and holds the names of the coat colors, such as {coat.shade}. */
const inCoat = (svg: string, coat: Coat) => svg.replace(/\{([\w.]+)\}/g, (_, tone: string) => art.coats[coat][tone as keyof (typeof art.coats)[Coat]]);
const hatParts = (l: Look) => {
  if (l.hat === "none") return "";
  const [down, scale] = art.hatPlace[l.friend];
  return `<g transform="translate(200 ${116 + down!}) scale(${scale}) translate(-200 -116)">${art.hats[l.hat]}</g>`;
};
/** The picture is 420 by 490, with the feet at 464 from the top. */
const frame = (inner: string, w: number, h: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -20 420 490" width="${w}" height="${h}"><g transform="translate(10 12)">${inner}</g></svg>`;
export const BODY = { w: 420, h: 490, feet: 464 } as const;

export const bodySvg = (l: Look, w: number, h: number) => frame(inCoat(art.friends[l.friend], l.coat), w, h);
export const hatSvg = (l: Look, w: number, h: number) => frame(hatParts(l), w, h);
const footArt = (l: Look) => (l.friend === "duck" ? art.foot.orange : art.foot.coat);
/** One foot, with its middle in the middle of the box. */
export const FOOT = { w: 104, h: 70 } as const;
export const footSvg = (l: Look, w: number, h: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-FOOT.w / 2} ${-FOOT.h / 2} ${FOOT.w} ${FOOT.h}" width="${w}" height="${h}">${inCoat(footArt(l), l.coat)}</svg>`;
/** A whole friend, with feet, for pages outside the map. */
export const friendSvg = (l: Look) =>
  frame([-1, 1].map((q) => `<g transform="translate(${200 + q * 48} 424)">${inCoat(footArt(l), l.coat)}</g>`).join("") + inCoat(art.friends[l.friend], l.coat) + hatParts(l), 420, 490);
export const propSize = (name: PropName) => ({ w: art.props[name].w, h: art.props[name].h });
export const propSvg = (name: PropName, w: number, h: number) => {
  const p = art.props[name];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.w} ${p.h}" width="${w}" height="${h}">${p.s}</svg>`;
};
export const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

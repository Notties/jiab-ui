/** How rare something is: always a color and one to three stars, never a color alone. */
export const rarities = {
  common: { color: "var(--jiab-common)", stars: 1 },
  special: { color: "var(--jiab-special)", stars: 2 },
  rare: { color: "var(--jiab-rare)", stars: 3 },
} as const;

export type Rarity = keyof typeof rarities;

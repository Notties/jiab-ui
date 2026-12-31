"use client";
import { TileChoice } from "@jiab-ui/react";
import {
  BunnyColorIcon, CakeColorIcon, CampfireColorIcon, CookieColorIcon, CrownColorIcon, FlowerColorIcon, HeartColorIcon, KittyColorIcon, MangoColorIcon,
  PartyHatColorIcon, PopcornColorIcon, PuppyColorIcon, RainbowColorIcon, RocketColorIcon, StarColorIcon, SunColorIcon,
} from "@jiab-ui/react/icons";

const snacks = [
  { value: "popcorn", label: "Popcorn", art: <PopcornColorIcon /> },
  { value: "cookies", label: "Cookies", art: <CookieColorIcon /> },
  { value: "cake", label: "Cake", art: <CakeColorIcon /> },
  { value: "mango", label: "Mango", art: <MangoColorIcon /> },
];

export function Basic() {
  return <TileChoice label="What to bring" options={snacks} defaultValue="popcorn" />;
}

const places = [
  { value: "theatre", label: "Theatre", art: <PopcornColorIcon /> },
  { value: "campfire", label: "Campfire", art: <CampfireColorIcon /> },
];

export function Beside() {
  return <TileChoice label="Where is the party?" options={places} defaultValue="campfire" columns={2} words="beside" />;
}

const stickers = [
  { value: "none", label: "None", group: "none" },
  { value: "heart", label: "Heart", art: <HeartColorIcon />, group: "small" },
  { value: "star", label: "Star", art: <StarColorIcon />, group: "small" },
  { value: "crown", label: "Crown", art: <CrownColorIcon />, group: "small" },
  { value: "hat", label: "Party hat", art: <PartyHatColorIcon />, group: "small" },
  { value: "kitty", label: "Kitty", art: <KittyColorIcon />, group: "animals" },
  { value: "bunny", label: "Bunny", art: <BunnyColorIcon />, group: "animals" },
  { value: "puppy", label: "Puppy", art: <PuppyColorIcon />, group: "animals" },
  { value: "sun", label: "Sun", art: <SunColorIcon />, group: "outside" },
  { value: "rainbow", label: "Rainbow", art: <RainbowColorIcon />, group: "outside" },
  { value: "flower", label: "Flower", art: <FlowerColorIcon />, group: "outside" },
  { value: "rocket", label: "Rocket", art: <RocketColorIcon />, group: "outside" },
];

export function InRows() {
  return <TileChoice label="Sticker" options={stickers} defaultValue="bunny" rows={2} words="hidden" />;
}

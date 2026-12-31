"use client";
import { Button, ColorChoice, GiftBox, TileChoice } from "@jiab-ui/react";
import { CrownColorIcon, HeartColorIcon, KittyColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { wrapNames, wraps } from "@jiab-ui/tokens";
import { useState } from "react";

export function Shapes() {
  return (
    <>
      <GiftBox className="w-28" shape="cube" paper="rose" label="Square box" />
      <GiftBox className="w-28" shape="wide" paper="mint" label="Flat box" />
      <GiftBox className="w-28" shape="tall" paper="sunny" label="Tall box" />
      <GiftBox className="w-28" shape="round" paper="grape" label="Round box" />
    </>
  );
}

export function Papers() {
  return wrapNames.map((name) => <GiftBox key={name} className="w-20" paper={name} label={`Box in ${name} paper`} />);
}

export function OpenIt() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GiftBox paper="orange" sticker={<HeartColorIcon look="sticker" />} open={open} label={open ? "An open gift" : "A closed gift"} />
      <Button onClick={() => setOpen(!open)}>{open ? "Close it" : "Open it"}</Button>
    </>
  );
}

const word = (name: string) => name[0]!.toUpperCase() + name.slice(1);

const shapes = (["cube", "wide", "tall", "round"] as const).map((value) => ({ value, label: word(value), art: <GiftBox shape={value} paper="kraft" className="w-12" /> }));

const papers = wrapNames.map((name) => ({ value: name, label: word(name), color: wraps[name].face }));

const stickers = [
  { value: "none", label: "None", icon: null },
  { value: "heart", label: "Heart", icon: <HeartColorIcon look="sticker" /> },
  { value: "star", label: "Star", icon: <StarColorIcon look="sticker" /> },
  { value: "crown", label: "Crown", icon: <CrownColorIcon look="sticker" /> },
  { value: "kitty", label: "Kitty", icon: <KittyColorIcon look="sticker" /> },
];

export function WrapIt() {
  const [shape, setShape] = useState(shapes[0]!.value);
  const [paper, setPaper] = useState(wrapNames[3]!);
  const [sticker, setSticker] = useState("star");
  return (
    <div className="grid gap-5">
      <GiftBox className="mx-auto w-44" shape={shape} paper={paper} sticker={stickers.find((s) => s.value === sticker)?.icon} label="Your gift" />
      <TileChoice label="Box" options={shapes} value={shape} onValueChange={setShape} words="hidden" />
      <ColorChoice label="Paper" options={papers} value={paper} onValueChange={setPaper} />
      <TileChoice label="Sticker" options={stickers.map(({ icon, ...s }) => ({ ...s, art: icon }))} value={sticker} onValueChange={setSticker} columns={5} words="hidden" />
    </div>
  );
}

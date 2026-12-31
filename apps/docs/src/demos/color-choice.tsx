"use client";
import { ColorChoice } from "@jiab-ui/react";
import { ShirtColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

const colors = [
  { value: "orange", label: "Orange", color: "#f68b48" },
  { value: "rose", label: "Rose", color: "#ea7f90" },
  { value: "sunny", label: "Sunny", color: "#f5c65c" },
  { value: "mint", label: "Mint", color: "#5fb9a8" },
  { value: "sky", label: "Sky", color: "#74aae3" },
  { value: "grape", label: "Grape", color: "#a28cdb" },
];

export function Basic() {
  return <ColorChoice label="Shirt color" options={colors} defaultValue="mint" />;
}

export function WithPicture() {
  return <ColorChoice label="Icon color" options={[{ value: "own", label: "Its own", art: <StarColorIcon look="plain" /> }, ...colors]} defaultValue="own" />;
}

export function WithPreview() {
  const [value, setValue] = useState("rose");
  const color = colors.find((c) => c.value === value)?.color;
  return (
    <div className="flex items-center gap-4">
      <span className="grid size-24 flex-none place-items-center rounded-3xl" style={{ backgroundColor: color }}>
        <ShirtColorIcon look="sticker" className="size-18" />
      </span>
      <ColorChoice label="Background" options={colors} value={value} onValueChange={setValue} />
    </div>
  );
}

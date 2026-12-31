"use client";
import { Select } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  const [size, setSize] = useState<string | null>(null);
  return (
    <Select
      label="Shirt size"
      placeholder="Pick one"
      value={size}
      onValueChange={setSize}
      options={[
        { value: "s", label: "Small" },
        { value: "m", label: "Medium" },
        { value: "l", label: "Large" },
        { value: "xl", label: "Extra large", disabled: true },
      ]}
    />
  );
}

const parties = [
  { value: "swap", label: "Gift swap", art: <Art name="gift" /> },
  { value: "lucky", label: "Lucky draw", art: <Art name="cup" /> },
  { value: "birthday", label: "Birthday", art: <Art name="cake" /> },
  { value: "lantern", label: "Lantern night", art: <Art name="lantern" /> },
  { value: "fishing", label: "Pond fishing", art: <Art name="goldfish" /> },
  { value: "new-year", label: "New Year party", art: <Art name="popper" /> },
];

export function WithPictures() {
  return <Select label="What kind of party?" options={parties} defaultValue="new-year" hint="Type a letter to jump." />;
}

export function LabelInside() {
  return <Select labelInside label="What kind of party?" options={parties} />;
}

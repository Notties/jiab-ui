"use client";
import { RadioGroup } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return (
    <RadioGroup
      label="When does it start?"
      defaultValue="evening"
      options={[
        { value: "noon", label: "At noon" },
        { value: "evening", label: "In the evening" },
        { value: "midnight", label: "At midnight", disabled: true },
      ]}
    />
  );
}

const ways = [
  { value: "draw", label: "Draw a name", hint: "You buy for one person", art: <Art name="slip" /> },
  { value: "box", label: "Pick a box", hint: "Numbered boxes, one each", art: <Art name="gift-numbered" /> },
  { value: "lucky", label: "Lucky draw", hint: "A host draws the winners", art: <Art name="cup" /> },
];

export function WithPictures() {
  return <RadioGroup label="How do we swap gifts?" options={ways} defaultValue="draw" />;
}

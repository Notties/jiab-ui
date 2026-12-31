"use client";
import { PictureChoice } from "@jiab-ui/react";
import { Art } from "@/components/art";

const friends = [
  { value: "nak", label: "Nak", color: "#f9bd85", art: <Art name="otter" /> },
  { value: "mali", label: "Mali", color: "#86c7ed", art: <Art name="elephant" /> },
  { value: "pomelo", label: "Pomelo", color: "#86d2c1", art: <Art name="kitty" /> },
  { value: "taro", label: "Taro", color: "#f9b1bb", art: <Art name="buffalo" />, disabled: true, disabledReason: "taken" },
  { value: "jaew", label: "Jaew", color: "#bdb1ee", art: <Art name="duck" /> },
  { value: "tokto", label: "Tokto", color: "#f8d179", art: <Art name="gecko" /> },
];

export function Basic() {
  return <PictureChoice label="Pick your friend" options={friends} defaultValue="nak" hint="Taro is taken by someone else in this room." />;
}

"use client";
import { ClockIcon, Label, Tag } from "@jiab-ui/react";
import { CalendarColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

export function Basic() {
  return (
    <div className="grid gap-2">
      <Label htmlFor="lights">Color of the lights</Label>
      <input id="lights" type="color" defaultValue="#f5c65c" className="h-14 w-full cursor-pointer rounded-2xl bg-paper p-2 outlined focus-visible:outlined-focus [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0" />
    </div>
  );
}

export function WithIcon() {
  return (
    <>
      <Label icon={<ClockIcon />}>Doors open</Label>
      <Label icon={<CalendarColorIcon />}>Party day</Label>
    </>
  );
}

export function Marks() {
  return (
    <>
      <Label required>Your name</Label>
      <Label optional>Allergies</Label>
      <Label optional="ไม่ใส่ก็ได้">ชื่อเล่น</Label>
    </>
  );
}

export function ForGroup() {
  const [fruit, setFruit] = useState(["Mango", "Durian", "Rambutan"]);
  return (
    <div role="group" aria-labelledby="basket" className="grid gap-2.5">
      <Label as="span" id="basket">In the basket</Label>
      <div className="flex min-h-11 flex-wrap items-center gap-2">
        {fruit.map((name) => <Tag key={name} onRemove={() => setFruit(fruit.filter((f) => f !== name))}>{name}</Tag>)}
        {fruit.length === 0 && <span className="text-ink-soft">Nothing yet.</span>}
      </div>
    </div>
  );
}

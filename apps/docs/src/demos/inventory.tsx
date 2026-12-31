"use client";
import { Button, Inventory, type InventoryItem } from "@jiab-ui/react";
import { KeyColorIcon, PotionColorIcon, WandColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

const things: InventoryItem[] = [
  { id: "mango", name: "Mango", art: <Art name="mango" />, count: 5, text: "Gives one heart back." },
  { id: "coconut", name: "Coconut", art: <Art name="coconut" />, count: 2, text: "Good for a long walk." },
  { id: "chili", name: "Chili", art: <Art name="chili" />, count: 12, text: "Makes you run, and cry a little." },
  { id: "lantern", name: "Paper lantern", art: <Art name="lantern" />, rarity: "special", text: "Lights up one dark cave." },
  { id: "potion", name: "Sleepy potion", art: <PotionColorIcon look="plain" />, count: 3, rarity: "special", text: "Everybody close by takes a nap." },
  { id: "wand", name: "Star wand", art: <WandColorIcon look="plain" />, rarity: "rare", text: "Turns stones into popcorn.", fresh: true },
  { id: "key", name: "Rusty key", art: <KeyColorIcon look="plain" />, text: "It must open something." },
];

export function Basic() {
  const [items, setItems] = useState(things);
  const [picked, setPicked] = useState("mango");
  const use = (id: string) => {
    setItems(items.flatMap((item) => (item.id !== id ? item : (item.count ?? 1) > 1 ? { ...item, count: item.count! - 1 } : [])));
  };
  return (
    <Inventory
      className="mx-auto max-w-2xl"
      label="Your bag"
      items={items}
      value={picked}
      onValueChange={(id) => {
        setPicked(id);
        setItems(items.map((item) => (item.id === id ? { ...item, fresh: false } : item)));
      }}
      actions={(item) => <Button size="sm" sound="claim" onClick={() => use(item.id)}>Use one</Button>}
    />
  );
}

export function Small() {
  return (
    <Inventory className="mx-auto max-w-sm" label="Lunch box" items={things.slice(0, 3)} size={6} columns={3}>
      Three things for today. What do you want first?
    </Inventory>
  );
}

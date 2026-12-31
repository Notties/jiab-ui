"use client";
import { FlowerColorIcon, FrogColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { MemoryGame } from "@jiab-ui/react";
import { Art } from "@/components/art";

const things = [
  { id: "mango", name: "Mango", art: <Art name="mango" /> },
  { id: "chili", name: "Chili", art: <Art name="chili" /> },
  { id: "lantern", name: "Lantern", art: <Art name="lantern" /> },
  { id: "goldfish", name: "Goldfish", art: <Art name="goldfish" /> },
  { id: "coconut", name: "Coconut", art: <Art name="coconut" /> },
  { id: "cake", name: "Cake", art: <Art name="cake" /> },
];

export function Basic() {
  return <MemoryGame className="mx-auto" label="At the market" pairs={things} />;
}

export function Small() {
  return (
    <MemoryGame
      className="mx-auto max-w-sm"
      label="ในสวน"
      columns={3}
      pairs={[{ id: "flower", name: "ดอกไม้", art: <FlowerColorIcon look="line" /> }, { id: "frog", name: "กบ", art: <FrogColorIcon look="line" /> }, { id: "star", name: "ดาว", art: <StarColorIcon look="line" /> }]}
      labels={{ pairs: (found, all) => `${found} จาก ${all} คู่`, turns: (n) => `เปิด ${n} ครั้ง`, card: (n) => `ไพ่ใบที่ ${n}`, found: "เจอแล้ว", won: (n) => `เจอครบใน ${n} ครั้ง`, again: "เล่นอีกครั้ง" }}
    />
  );
}

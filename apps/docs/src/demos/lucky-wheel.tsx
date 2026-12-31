"use client";
import { CoinColorIcon, GemColorIcon, GiftColorIcon, StarColorIcon } from "@jiab-ui/react/icons";
import { LuckyWheel } from "@jiab-ui/react";
import { Art } from "@/components/art";

const slices = [
  { id: "mango", label: "Mango", art: <Art name="mango" /> },
  { id: "coins", label: "50 coins", art: <CoinColorIcon look="line" /> },
  { id: "cake", label: "Cake", art: <Art name="cake" /> },
  { id: "gem", label: "Gem", art: <GemColorIcon look="line" /> },
  { id: "chili", label: "Chili", art: <Art name="chili" /> },
  { id: "gift", label: "Gift", art: <GiftColorIcon look="line" /> },
];

export function Basic() {
  return <LuckyWheel className="mx-auto" label="Wheel of the day" slices={slices} onSpin={() => slices[Math.floor(Math.random() * slices.length)]!.id} />;
}

export function Waiting() {
  return (
    <LuckyWheel
      className="mx-auto max-w-xs"
      label="Who washes up?"
      slices={[{ id: "nak", label: "Nak", art: <Art name="otter" /> }, { id: "mali", label: "Mali", art: <Art name="elephant" /> }, { id: "pomelo", label: "Pomelo", art: <Art name="kitty" /> }, { id: "jaew", label: "Jaew", art: <Art name="duck" /> }]}
      labels={{ ready: "Who washes up?", won: (name) => `${name} washes up!` }}
      // as if a server had to think about it
      onSpin={() => new Promise((answer) => setTimeout(() => answer("mali"), 2000))}
    />
  );
}

export function Many() {
  return (
    <LuckyWheel
      className="mx-auto max-w-sm"
      label="Money off"
      slices={[5, 10, 5, 15, 5, 20, 5, 10, 5, 50].map((off, i) => ({ id: `${i}`, label: `${off}%`, art: off > 15 && <StarColorIcon look="line" /> }))}
      labels={{ ready: "One spin a day", won: (off) => `${off} off your next order` }}
      onSpin={() => "5"}
    />
  );
}

export function InThai() {
  return (
    <LuckyWheel
      className="mx-auto max-w-xs"
      label="วงล้อของวันนี้"
      slices={[{ id: "star", label: "ดาวพิเศษ", art: <StarColorIcon look="line" /> }, { id: "again", label: "หมุนอีกครั้ง" }, { id: "mango", label: "มะม่วง", art: <Art name="mango" /> }, { id: "none", label: "ลองใหม่พรุ่งนี้" }, { id: "coin", label: "เหรียญ", art: <CoinColorIcon look="line" /> }]}
      labels={{ spin: "หมุน", ready: "วันนี้จะได้อะไรนะ", wait: "กำลังหมุน", won: (name) => `ได้ ${name}!` }}
      onSpin={() => "mango"}
    />
  );
}

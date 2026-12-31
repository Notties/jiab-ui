"use client";
import { CoinColorIcon, GemColorIcon, WandColorIcon } from "@jiab-ui/react/icons";
import { Button, EggMachine, type EggPrize } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const prizes: EggPrize[] = [
  { name: "Mango", art: <Art name="mango" />, rarity: "common", text: "Sweet, and a little sticky." },
  { name: "Goldfish", art: <Art name="goldfish" />, rarity: "special", text: "It already has a name." },
  { name: "Star wand", art: <WandColorIcon look="sticker" />, rarity: "rare", text: "Nobody knows what it does." },
];

export function Basic() {
  const [turns, setTurns] = useState(0);
  return (
    <EggMachine
      className="mx-auto"
      label="Surprise eggs"
      onTurn={() => {
        setTurns(turns + 1);
        return prizes[turns % prizes.length]!;
      }}
    />
  );
}

export function WithPrice() {
  const [coins, setCoins] = useState(2);
  return (
    <div className="mx-auto grid w-full max-w-80 justify-items-center gap-4">
      <EggMachine
        label="Gem eggs"
        eggs={["lilac", "blue"]}
        disabled={coins === 0}
        price={<><CoinColorIcon look="plain" /> 1</>}
        labels={{ ready: coins ? `You have ${coins} coins.` : "You have no coins left." }}
        onTurn={() => {
          setCoins(coins - 1);
          return { name: "A gem", art: <GemColorIcon look="sticker" />, rarity: "special" };
        }}
      />
      <Button variant="coin" size="sm" onClick={() => setCoins(coins + 1)}>Get a coin</Button>
    </div>
  );
}

export function InThai() {
  return (
    <EggMachine
      className="mx-auto"
      label="ตู้ไข่เสี่ยงโชค"
      eggs={["gold", "orange", "red"]}
      labels={{ turn: "หมุน", ready: "วันนี้จะได้อะไรนะ", wait: "กำลังมาแล้ว", drop: "ออกมาแล้ว!", egg: "เปิดเลย", got: (name) => `ได้ ${name}`, special: "พิเศษ" }}
      onTurn={() => ({ name: "โคมไฟสีแดง", art: <Art name="lantern" />, rarity: "special", text: "แขวนไว้หน้าบ้านได้เลย" })}
    />
  );
}

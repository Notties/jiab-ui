"use client";
import { Dice } from "@jiab-ui/react";

export function Basic() {
  return <Dice className="mx-auto" />;
}

export function One() {
  return <Dice className="mx-auto" count={1} tone="coin" defaultValue={[1]} labels={{ roll: "ทอย", ready: "ทอยลูกเต๋า", rolling: "กำลังกลิ้ง", rolled: (_, total) => `ได้ ${total} แต้ม` }} />;
}

export function Yours() {
  return (
    <Dice
      className="mx-auto"
      count={5}
      tone="main"
      defaultValue={[2, 3, 4, 5, 6]}
      // as if a server had rolled them
      onRoll={() => new Promise((answer) => setTimeout(() => answer([6, 6, 6, 6, 5]), 1200))}
      labels={{ rolled: (_, total) => `Together ${total}` }}
    />
  );
}

"use client";
import { Button, ScratchCard } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  const [card, setCard] = useState(0);
  const won = card % 2 === 0;
  return (
    <ScratchCard key={card} className="mx-auto" label="New Year card" confetti={won} actions={<Button size="sm" onClick={() => setCard(card + 1)}>Another card</Button>}>
      {won ? <Art name="coconut" className="h-24 w-auto" /> : <Art name="chili" className="h-24 w-auto" />}
      <b className="text-title leading-tight">{won ? "A free coconut!" : "Only a chili"}</b>
      <span className="text-body text-ink-soft">{won ? "Show this at the stall." : "The next one may be better."}</span>
    </ScratchCard>
  );
}

export function Words() {
  return (
    <ScratchCard className="mx-auto" label="คำทำนายวันนี้" labels={{ scratch: "ขูดตรงนี้", hidden: "มีคำทำนายซ่อนอยู่", show: "เปิดทั้งหมด" }}>
      <b lang="th" className="text-title text-balance">วันนี้จะมีคนเลี้ยงข้าวเหนียวมะม่วง</b>
      <span lang="th" className="text-body text-ink-soft">เลขนำโชค 7</span>
    </ScratchCard>
  );
}

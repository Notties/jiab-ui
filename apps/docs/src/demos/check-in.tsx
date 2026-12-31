"use client";
import { Button, CheckIn } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const week = [
  { art: <Art name="coin" />, reward: "10 coins" },
  { art: <Art name="seeds" />, reward: "3 seeds" },
  { art: <Art name="coin" />, reward: "20 coins" },
  { art: <Art name="lantern" />, reward: "Lantern" },
  { art: <Art name="coin" />, reward: "40 coins" },
  { art: <Art name="mango" />, reward: "Mango" },
  { art: <Art name="goldfish" />, reward: "A goldfish!" },
];

export function Basic() {
  const [done, setDone] = useState(3);
  return (
    <>
      <CheckIn className="max-w-lg" label="Gifts of this week" days={week} done={done} onCheckIn={setDone} />
      {done === week.length && <Button size="sm" variant="quiet" className="w-fit" onClick={() => setDone(0)}>Start a new week</Button>}
    </>
  );
}

export function UntilTomorrow() {
  return <CheckIn className="max-w-lg" label="Three days in a row" days={week.slice(0, 3)} done={1} open={false} />;
}

export function InThai() {
  return <CheckIn className="max-w-lg" label="ของขวัญประจำวัน" days={[{ art: <Art name="coin" />, reward: "10 เหรียญ" }, { art: <Art name="cake" />, reward: "เค้ก" }, { art: <Art name="gift" />, reward: "กล่องใหญ่" }]} done={1} dayLabel={(n) => `วันที่ ${n}`} openLabel="เปิดเลย" doneLabel="รับแล้ว" />;
}

"use client";
import { DatePicker, TimePicker } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [time, setTime] = useState<string | null>("18:30");
  return <TimePicker label="Doors open" value={time} onValueChange={setTime} hint="Roll the wheels and watch the sky." />;
}

export function Limits() {
  return <TimePicker label="Pick up your order" min="10:00" max="19:00" step={15} start="12:00" hint="Every quarter of an hour, from 10 to 7." />;
}

export function WithDate() {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <DatePicker popup labelInside label="Day" min="today" />
      <TimePicker labelInside label="Time" start="19:00" />
    </div>
  );
}

export function InThai() {
  return <TimePicker label="เริ่มงานกี่โมง" locale="th-TH" start="18:00" placeholder="เลือกเวลา" labels={{ hour: "ชั่วโมง", minute: "นาที", done: "เสร็จแล้ว" }} />;
}

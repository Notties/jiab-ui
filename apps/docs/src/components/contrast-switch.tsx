"use client";
import { Switch } from "@jiab-ui/react";
import { setLook, useLook, useSystemContrast, useSystemStill } from "./look";
import { useWords } from "./speak";

export function ContrastSwitch({ className }: { className?: string }) {
  const { contrast } = useLook();
  const system = useSystemContrast();
  const say = useWords({ label: "More contrast", hint: "Try it here, on this page." }, { label: "เพิ่มความต่างของสี", hint: "ลองได้เลยบนหน้านี้" });
  return <Switch {...say} checked={contrast ? contrast === "more" : system} onCheckedChange={(on) => setLook({ contrast: on ? "more" : "normal" })} className={className} />;
}

export function MovementSwitch({ className }: { className?: string }) {
  const { motion } = useLook();
  const still = useSystemStill();
  const say = useWords({ label: "Movement", less: "Your device asks for less.", off: "Off, and everything stands still." }, { label: "การเคลื่อนไหว", less: "เครื่องของคุณตั้งให้ขยับน้อยลง", off: "ปิดแล้วทุกอย่างจะหยุดนิ่ง" });
  return <Switch label={say.label} hint={still ? say.less : say.off} disabled={still} checked={motion && !still} onCheckedChange={(on) => setLook({ motion: on })} className={className} />;
}

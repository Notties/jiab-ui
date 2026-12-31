"use client";
import { InviteCard } from "@jiab-ui/react";

export function Basic() {
  return <InviteCard className="max-w-100" label="Room code" code="LEAF-94" link="https://example.com/join/LEAF-94" />;
}

export function InThai() {
  return (
    <InviteCard
      className="max-w-100"
      label="รหัสห้อง"
      code="CAMP-24"
      link="https://example.com/join/CAMP-24"
      message="มางานปีใหม่ด้วยกันนะ เข้าห้องที่ https://example.com/join/CAMP-24"
      labels={{ copy: "คัดลอกคำเชิญ", copied: "คัดลอกแล้ว", failed: "คัดลอกไม่ได้", scan: "สแกนเพื่อเข้าห้อง" }}
    />
  );
}

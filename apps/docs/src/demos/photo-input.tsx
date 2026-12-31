"use client";
import { PhotoInput } from "@jiab-ui/react";
import { ChickColorIcon } from "@jiab-ui/react/icons";

export function Basic() {
  return <PhotoInput label="Picture of the gift" maxSize={5_000_000} hint="JPG or PNG, up to 5 MB." />;
}

export function Many() {
  return <PhotoInput label="Photos of the party" max={6} hint="Up to six. The first one is the cover." />;
}

export function InThai() {
  return (
    <PhotoInput
      label="รูปโปรไฟล์"
      optional="ไม่ใส่ก็ได้"
      art={<ChickColorIcon look="sticker" />}
      labels={{ add: "ใส่รูปของคุณ", drop: "กดตรงนี้ หรือลากรูปมาวาง", change: "กดเพื่อเปลี่ยนรูป", remove: (name) => `ลบ ${name}`, type: (name) => `${name} ไม่ใช่รูปภาพ` }}
    />
  );
}

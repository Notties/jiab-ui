"use client";
import { QrCode, TextInput } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  return <QrCode value="https://example.com/join/LEAF-94" label="Scan to join the party" />;
}

export function WhileYouType() {
  const [text, setText] = useState("ยินดีต้อนรับ");
  return (
    <div className="flex flex-wrap items-center gap-6">
      <QrCode value={text} label="What you typed, as a code" className="w-40" />
      <TextInput label="Text in the code" value={text} onValueChange={setText} maxLength={120} className="min-w-56 flex-1" />
    </div>
  );
}

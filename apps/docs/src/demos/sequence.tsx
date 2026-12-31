"use client";
import { Sequence, type SequenceCall, type SequencePart } from "@jiab-ui/react";
import { BrowserColorIcon, CoffeeColorIcon, DatabaseColorIcon, MailColorIcon, ShieldColorIcon, UserColorIcon } from "@jiab-ui/react/icons";

const parts: SequencePart[] = [
  { id: "web", name: "Web app", kind: "Client", icon: <BrowserColorIcon /> },
  { id: "accounts", name: "Accounts", kind: "Service", icon: <ShieldColorIcon />, text: "The only one who ever sees a password." },
  { id: "db", name: "Users DB", kind: "Database", icon: <DatabaseColorIcon />, text: "Keeps a scrambled password, never the real one." },
];
const calls: SequenceCall[] = [
  { from: "web", to: "accounts", name: "Sign me in", text: "Somebody typed a name and a password." },
  { from: "accounts", to: "db", name: "Who is this?", text: "It looks for the name, not for the password." },
  { from: "db", to: "accounts", name: "Here they are", answer: true },
  { from: "accounts", to: "accounts", name: "Compare", text: "Both passwords are scrambled the same way, and then compared." },
  { from: "accounts", to: "web", name: "A ticket", text: "The web app shows it with everything it asks for from now on.", answer: true },
];

export function Basic() {
  return <Sequence label="Signing in" parts={parts} calls={calls}>Press play, or a number to jump there.</Sequence>;
}

const resetParts: SequencePart[] = [
  { id: "web", name: "Web app", icon: <BrowserColorIcon /> },
  { id: "accounts", name: "Accounts", icon: <ShieldColorIcon /> },
  { id: "mail", name: "Mail sender", icon: <MailColorIcon /> },
];
const resetCalls: SequenceCall[] = [
  { from: "web", to: "accounts", name: "I forgot it", text: "It sends the address, and nothing else." },
  { from: "accounts", to: "mail", name: "Send a link", text: "The link works for one hour.", block: "Only if we know the address" },
  { from: "mail", to: "accounts", name: "Mailbox full", text: "It tries again in ten minutes.", answer: true, fail: true, block: "Only if we know the address" },
  { from: "accounts", to: "web", name: "Mail is sent", text: "It says so every time, so nobody can find out who has an account.", answer: true },
];

export function Blocks() {
  return <Sequence label="A new password" parts={resetParts} calls={resetCalls}>One of these goes wrong. Which one?</Sequence>;
}

const cafe: SequencePart[] = [
  { id: "guest", name: "ลูกค้า", icon: <UserColorIcon /> },
  { id: "bar", name: "บาริสต้า", icon: <CoffeeColorIcon /> },
];
const cafeCalls: SequenceCall[] = [
  { from: "guest", to: "bar", name: "ขอลาเต้หนึ่งแก้ว", text: "บอกได้เลยว่าหวานน้อยหรือหวานปกติ" },
  { from: "bar", to: "bar", name: "ชงกาแฟ", text: "ใช้เวลาประมาณสามนาที" },
  { from: "bar", to: "guest", name: "ได้แล้วค่ะ", text: "ร้อน ๆ ระวังลวกมือนะ", answer: true },
];

export function InThai() {
  return (
    <Sequence label="สั่งกาแฟ" parts={cafe} calls={cafeCalls} labels={{ play: "เล่น", pause: "หยุดก่อน", back: "ย้อนกลับ", next: "ขั้นต่อไป", answer: "ตอบกลับ", step: (n, total) => `ขั้นที่ ${n} จาก ${total}`, says: (from, to) => (from === to ? from : `${from} ถึง ${to}`) }}>
      ใครพูดอะไรกับใคร ก่อนหลังยังไง
    </Sequence>
  );
}

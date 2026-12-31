"use client";
import { Flowchart, type FlowLink, type FlowStep } from "@jiab-ui/react";
import { BoxColorIcon, BranchColorIcon, BugColorIcon, CashColorIcon, ChatColorIcon, GiftColorIcon, RocketColorIcon, TicketColorIcon } from "@jiab-ui/react/icons";

const steps: FlowStep[] = [
  { id: "start", name: "I want to bring it back", kind: "start" },
  { id: "late", name: "More than 30 days?", kind: "question", text: "Count from the day it came to you." },
  { id: "broken", name: "Is it broken?", kind: "question", text: "Something that broke by itself counts, also after 30 days." },
  { id: "pack", name: "Pack it up", icon: <BoxColorIcon />, text: "The old box is fine. Put the ticket inside." },
  { id: "talk", name: "Talk to us", icon: <ChatColorIcon />, text: "We find a way. Often we can repair it." },
  { id: "money", name: "Money back", kind: "end", icon: <CashColorIcon />, text: "In three to five days." },
  { id: "gift", name: "A voucher", kind: "end", icon: <TicketColorIcon />, text: "For the next time." },
];
const links: FlowLink[] = [
  { from: "start", to: "late" },
  { from: "late", to: "pack", text: "No" },
  { from: "late", to: "broken", text: "Yes" },
  { from: "broken", to: "talk", text: "Yes" },
  { from: "broken", to: "gift", text: "No" },
  { from: "pack", to: "money" },
  { from: "talk", to: "money" },
];

export function Basic() {
  return <Flowchart label="Can I bring this back?" steps={steps} links={links}>Answer two questions and you know.</Flowchart>;
}

const release: FlowStep[] = [
  { id: "change", name: "New change", kind: "start", icon: <BranchColorIcon />, at: [0, 0] },
  { id: "green", name: "Tests green?", kind: "question", text: "All of them, not nearly all.", at: [1, 0] },
  { id: "fix", name: "Fix it", icon: <BugColorIcon />, text: "And then the tests run again.", at: [1, 1] },
  { id: "live", name: "Go live", kind: "end", icon: <RocketColorIcon />, text: "Well done!", at: [2, 0] },
];
const releaseLinks: FlowLink[] = [
  { from: "change", to: "green" },
  { from: "green", to: "live", text: "Yes" },
  { from: "green", to: "fix", text: "No" },
  { from: "fix", to: "green" },
];

export function GoingBack() {
  return <Flowchart label="Is it ready?" direction="auto" steps={release} links={releaseLinks} />;
}

const gift: FlowStep[] = [
  { id: "start", name: "หาของขวัญ", kind: "start" },
  { id: "know", name: "รู้ไหมว่าเขาชอบอะไร", kind: "question", text: "ลองนึกถึงสิ่งที่เขาพูดบ่อย ๆ" },
  { id: "buy", name: "ซื้อสิ่งนั้นเลย", kind: "end", icon: <GiftColorIcon />, text: "ห่อสวย ๆ ด้วยนะ" },
  { id: "card", name: "ให้บัตรของขวัญ", kind: "end", icon: <TicketColorIcon />, text: "ให้เขาเลือกเองได้เลย" },
];
const giftLinks: FlowLink[] = [{ from: "start", to: "know" }, { from: "know", to: "buy", text: "รู้" }, { from: "know", to: "card", text: "ไม่รู้" }];

export function InThai() {
  return <Flowchart label="จะให้อะไรดี" steps={gift} links={giftLinks} labels={{ here: "อยู่ตรงนี้", next: "ต่อไป", back: "ย้อนกลับ", again: "เริ่มใหม่", goesTo: (names) => `ไปต่อที่ ${names}` }}>ตอบคำถามเดียวก็รู้แล้ว</Flowchart>;
}

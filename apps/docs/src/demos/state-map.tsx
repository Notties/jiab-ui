"use client";
import { StateMap, type MapMove, type MapState } from "@jiab-ui/react";
import { BasketColorIcon, BoxColorIcon, BulbColorIcon, CashColorIcon, CheckColorIcon, CrossColorIcon, EyeColorIcon, PencilColorIcon, TruckColorIcon } from "@jiab-ui/react/icons";

const states: MapState[] = [
  { id: "new", name: "New", icon: <BasketColorIcon />, text: "It waits for the money, for one hour." },
  { id: "paid", name: "Paid", icon: <CashColorIcon />, text: "Somebody packs it now." },
  { id: "sent", name: "On its way", icon: <TruckColorIcon />, text: "It can no longer be stopped." },
  { id: "done", name: "Delivered", icon: <BoxColorIcon />, color: "go", text: "Everybody is happy." },
  { id: "off", name: "Called off", icon: <CrossColorIcon />, color: "stop", text: "The money goes back, if there was any." },
];
const moves: MapMove[] = [
  { from: "new", to: "paid", text: "Money comes in" },
  { from: "paid", to: "sent", text: "Packed" },
  { from: "sent", to: "done", text: "At the door" },
  { from: "new", to: "off", text: "Too late" },
  { from: "paid", to: "off", text: "No, thanks" },
];

export function Basic() {
  return <StateMap label="The life of an order" states={states} moves={moves}>You decide what happens to it.</StateMap>;
}

const page: MapState[] = [
  { id: "draft", name: "Draft", icon: <PencilColorIcon />, text: "Only you can see it." },
  { id: "review", name: "In review", icon: <EyeColorIcon />, color: "coin", text: "Somebody else reads it first." },
  { id: "live", name: "Live", icon: <CheckColorIcon />, color: "go", text: "Everybody can see it." },
];
const pageMoves: MapMove[] = [
  { from: "draft", to: "review", text: "Ask" },
  { from: "review", to: "draft", text: "Not yet" },
  { from: "review", to: "live", text: "Looks good" },
];

export function ThereAndBack() {
  return <StateMap label="A page" states={page} moves={pageMoves} />;
}

const lamp: MapState[] = [
  { id: "off", name: "ปิดอยู่", icon: <BulbColorIcon tone="steel" />, text: "มืดจัง" },
  { id: "on", name: "เปิดอยู่", icon: <BulbColorIcon />, color: "coin", text: "สว่างแล้ว" },
];
const lampMoves: MapMove[] = [{ from: "off", to: "on", text: "กดเปิด" }, { from: "on", to: "off", text: "กดปิด" }];

export function InThai() {
  return <StateMap label="หลอดไฟ" states={lamp} moves={lampMoves} labels={{ here: "ตอนนี้", back: "ย้อนกลับ", again: "เริ่มใหม่", goesTo: (names) => `ไปเป็น ${names}` }} />;
}

"use client";
import { Layers, type Layer } from "@jiab-ui/react";
import { BeachColorIcon, BrowserColorIcon, BucketColorIcon, ChipColorIcon, CodeColorIcon, ContainerColorIcon, DatabaseColorIcon, GlobeColorIcon, PhoneColorIcon, PlugColorIcon, ServerColorIcon, ShieldColorIcon } from "@jiab-ui/react/icons";

const app: Layer[] = [
  { name: "What people see", icon: <BrowserColorIcon />, text: "Every button and every page. It asks the layer below for everything it shows.", items: [{ name: "Web", icon: <GlobeColorIcon /> }, { name: "Phone", icon: <PhoneColorIcon /> }] },
  { name: "The door", icon: <PlugColorIcon />, text: "Who is there, and what may they do? Nothing gets past it unseen.", items: [{ name: "API" }, { name: "Sign in", icon: <ShieldColorIcon /> }] },
  { name: "The rules", icon: <CodeColorIcon />, text: "What an order is, and when it is allowed. This is what makes it your shop.", items: [{ name: "Orders" }, { name: "Payments" }, { name: "Mails" }] },
  { name: "What is kept", icon: <DatabaseColorIcon />, text: "It is still there after a restart.", items: [{ name: "Database" }, { name: "Files", icon: <BucketColorIcon /> }] },
];

export function Basic() {
  return <Layers label="Our app, from top to bottom" layers={app}>Press play, or press a layer to read about it.</Layers>;
}

const machine: Layer[] = [
  { name: "Your app", icon: <CodeColorIcon />, color: "special" },
  { name: "Container", icon: <ContainerColorIcon />, color: "common" },
  { name: "Server", icon: <ServerColorIcon />, color: "rare" },
  { name: "Chips", icon: <ChipColorIcon />, color: "go" },
];

export function Simple() {
  return <Layers label="What it stands on" layers={machine} guide={null} />;
}

const sea: Layer[] = [
  { name: "ผิวน้ำ", icon: <BeachColorIcon />, color: "rare", text: "แดดส่องถึง ปลาตัวเล็กอยู่กันเยอะ" },
  { name: "น้ำลึก", color: "common", text: "เริ่มมืดแล้ว และน้ำเย็นลงเรื่อย ๆ" },
  { name: "ก้นทะเล", color: "coin", text: "มืดสนิท มีแต่ตัวที่ทนได้จริง ๆ" },
];

export function InThai() {
  return <Layers label="ทะเลมีกี่ชั้น" layers={sea} labels={{ play: "เล่น", pause: "หยุดก่อน", back: "ย้อนกลับ", next: "ชั้นต่อไป", step: (n, total) => `ชั้นที่ ${n} จาก ${total}` }}>กดเล่นเพื่อดำลงไปทีละชั้น</Layers>;
}

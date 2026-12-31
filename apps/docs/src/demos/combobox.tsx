"use client";
import { Combobox } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const places = ["Ayutthaya", "Bangkok", "Chiang Mai", "Chiang Rai", "Hat Yai", "Hua Hin", "Kanchanaburi", "Khon Kaen", "Krabi", "Nan", "Pai", "Phuket", "Sukhothai", "Trang", "Ubon Ratchathani"].map((name) => ({ value: name.toLowerCase().replace(" ", "-"), label: name }));

export function Basic() {
  const [place, setPlace] = useState<string | null>(null);
  return (
    <Combobox
      label="Where is the party?"
      options={places}
      value={place}
      onValueChange={setPlace}
      placeholder="Try “chi”"
      hint="Fifteen cities. Type a few letters."
      empty="No city like that. Try another spelling."
    />
  );
}

const prizes = [
  { value: "mango", label: "Mango", art: <Art name="mango" /> },
  { value: "goldfish", label: "Goldfish", art: <Art name="goldfish" /> },
  { value: "headphones", label: "Headphones", art: <Art name="headphones" /> },
  { value: "lantern", label: "Lantern", art: <Art name="lantern" /> },
  { value: "phone", label: "Phone", art: <Art name="phone" /> },
  { value: "tablet", label: "Tablet", art: <Art name="tablet" /> },
];

export function WithPictures() {
  return <Combobox label="Big prize" options={prizes} defaultValue="lantern" />;
}

export function LabelInside() {
  return (
    <>
      <Combobox labelInside label="City" options={places} />
      <Combobox labelInside label="Prize" options={prizes} defaultValue="goldfish" />
    </>
  );
}

const provinces = [{ value: "nan", label: "น่าน" }, { value: "cnx", label: "เชียงใหม่" }, { value: "cri", label: "เชียงราย" }, { value: "pkt", label: "ภูเก็ต" }, { value: "bkk", label: "กรุงเทพฯ" }];

export function InThai() {
  return <Combobox label="จังหวัด" options={provinces} placeholder="พิมพ์ชื่อจังหวัด" empty="ไม่เจอจังหวัดนี้" clearLabel="ล้าง" openLabel="ดูทั้งหมด" />;
}

"use client";
import { Button, QuestList, type Quest } from "@jiab-ui/react";
import { CoinColorIcon, FlowerColorIcon, GemColorIcon, HeartColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

const today: Quest[] = [
  { id: "fish", title: "Feed the goldfish", art: <Art name="goldfish" />, value: 5, max: 5, reward: { art: <CoinColorIcon look="plain" />, text: "50" } },
  { id: "flowers", title: "Pick eight flowers", art: <FlowerColorIcon />, value: 6, max: 8, reward: { art: <GemColorIcon look="plain" />, text: "2" } },
  { id: "wave", title: "Say hello to three friends", art: <Art name="kitty" />, value: 1, max: 3, reward: { art: <HeartColorIcon look="plain" />, text: "1" } },
  { id: "gift", title: "Open the gift of the day", art: <Art name="gift" />, value: 1, max: 1, reward: { art: <CoinColorIcon look="plain" />, text: "20" }, claimed: true },
];

export function Basic() {
  const [quests, setQuests] = useState(today);
  const flowers = quests.find((quest) => quest.id === "flowers")!;
  return (
    <>
      <QuestList className="mx-auto max-w-xl" label="Today" quests={quests} onClaim={(id) => setQuests(quests.map((quest) => (quest.id === id ? { ...quest, claimed: true } : quest)))} />
      <Button
        size="sm"
        variant="quiet"
        sound="pop"
        className="mx-auto w-fit"
        disabled={flowers.value >= flowers.max}
        onClick={() => setQuests(quests.map((quest) => (quest.id === "flowers" ? { ...quest, value: quest.value + 1 } : quest)))}
      >
        Pick a flower
      </Button>
    </>
  );
}

export function InThai() {
  return (
    <QuestList
      className="mx-auto max-w-xl"
      label="ภารกิจวันนี้"
      labels={{ claim: "รับ", claimed: "เสร็จแล้ว", total: (n, all) => `เสร็จ ${n} จาก ${all}`, progress: (n, of) => `${n}/${of}` }}
      quests={[
        { id: "rice", title: "หุงข้าวเหนียวให้เพื่อน", art: <Art name="mango" />, value: 2, max: 4, reward: { art: <CoinColorIcon look="plain" />, text: "30" } },
        { id: "lamp", title: "จุดโคมที่ริมน้ำ", art: <Art name="lantern" />, value: 1, max: 3, reward: { art: <GemColorIcon look="plain" />, text: "1" } },
      ]}
    />
  );
}

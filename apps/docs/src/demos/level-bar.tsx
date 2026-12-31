"use client";
import { Button, LevelBar } from "@jiab-ui/react";
import { GiftColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

/** Every level needs 40 points more than the one before. */
const needed = (level: number) => 80 + level * 40;

export function Basic() {
  const [{ level, xp }, setPoints] = useState({ level: 7, xp: 210 });
  const add = (points: number) => {
    const total = xp + points;
    setPoints(total >= needed(level) ? { level: level + 1, xp: total - needed(level) } : { level, xp: total });
  };
  return (
    <>
      <LevelBar className="max-w-md" label="Mali" level={level} xp={xp} max={needed(level)} />
      <div className="flex flex-wrap gap-3">
        <Button size="sm" variant="quiet" sound={false} onClick={() => add(30)}>Water the garden</Button>
        <Button size="sm" variant="coin" sound={false} onClick={() => add(120)}>Win a boat race</Button>
      </div>
    </>
  );
}

export function WithReward() {
  return <LevelBar className="max-w-md" label="Gardener" level={12} xp={340} max={560} next={<GiftColorIcon />} />;
}

export function InThai() {
  return <LevelBar className="max-w-md" label="ชาวสวนมือใหม่" level={3} xp={45} max={200} levelLabel={(n) => `เลเวล ${n}`} valueLabel={(n, of) => `${n} / ${of} แต้ม`} upLabel="เลเวลอัป!" />;
}

"use client";
import { Button, Leaderboard, type Player } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const friends: Player[] = [
  { id: "nak", name: "Nak", art: <Art name="otter" />, color: "#f9bd85", score: 2480 },
  { id: "pomelo", name: "Pomelo", art: <Art name="kitty" />, color: "#86d2c1", score: 2310 },
  { id: "jaew", name: "Jaew", art: <Art name="duck" />, color: "#bdb1ee", score: 1990 },
  { id: "tokto", name: "Tokto", art: <Art name="gecko" />, color: "#f8d179", score: 1720, moved: 2 },
  { id: "mali", name: "Mali", art: <Art name="elephant" />, color: "#86c7ed", score: 1540, you: true },
  { id: "thong", name: "ทองดี", art: <Art name="buffalo" />, color: "#f9b1bb", score: 1450, moved: -1 },
];

export function Basic() {
  const [players, setPlayers] = useState(friends);
  return (
    <>
      <Leaderboard className="mx-auto max-w-lg" label="Boat race of the week" players={players} />
      <Button size="sm" sound="splash" className="mx-auto w-fit" onClick={() => setPlayers(players.map((player) => (player.you ? { ...player, score: player.score + 230 } : player)))}>Race once more</Button>
    </>
  );
}

export function FarDown() {
  const many: Player[] = Array.from({ length: 40 }, (_, i) => ({ ...friends[i % 4]!, id: `${i}`, name: `${friends[i % 4]!.name} ${i + 1}`, score: 5000 - i * 90, moved: 0 }));
  return <Leaderboard className="mx-auto max-w-lg" label="Everybody" podium={false} rows={3} players={[...many, { ...friends[4]!, score: 2130, moved: 4 }]} />;
}

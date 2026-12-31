"use client";
import { FrogColorIcon } from "@jiab-ui/react/icons";
import { CatchGame } from "@jiab-ui/react";
import { Art } from "@/components/art";

export function Basic() {
  return <CatchGame className="mx-auto" label="Bop the chicks" trap={<Art name="chili" />}>Hit the chicks, not the chilies.</CatchGame>;
}

export function Calm() {
  return <CatchGame className="mx-auto" label="Hello, frogs" holes={6} seconds={20} pace="calm" tool={null} art={<FrogColorIcon look="sticker" />} labels={{ score: (n) => `${n} hellos`, done: (n) => `You said hello ${n} times` }}>Say hello to every frog.</CatchGame>;
}

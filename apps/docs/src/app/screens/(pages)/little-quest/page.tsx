import type { Metadata } from "next";
import { LittleQuest } from "@/demos/little-quest";

export const metadata: Metadata = { title: "Little quest" };

export default function LittleQuestScreen() {
  return <LittleQuest />;
}

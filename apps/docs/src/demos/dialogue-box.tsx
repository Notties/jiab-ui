"use client";
import { DialogueBox } from "@jiab-ui/react";
import { MangoColorIcon, WaveColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

const story = {
  hello: { text: "Oh, you are awake! It rained all night, and the bridge is gone.", next: "ask" },
  ask: { text: "I have to bring these mangoes to the other side. Will you help me?", choices: [{ value: "yes", label: "Sure, I can swim!", icon: <WaveColorIcon /> }, { value: "pay", label: "Do I get a mango?", icon: <MangoColorIcon /> }] },
  yes: { text: "You are the best. Hold on to my tail, and do not look down.", next: "hello" },
  pay: { text: "Hmm... One. A small one.", next: "yes" },
} as const;
type Line = keyof typeof story;

export function Basic() {
  const [at, setAt] = useState<Line>("hello");
  const line = story[at];
  return (
    <DialogueBox
      className="mx-auto max-w-2xl"
      name="Nak"
      art={<Art name="otter" />}
      text={line.text}
      choices={"choices" in line ? line.choices : undefined}
      onChoose={setAt}
      onNext={"next" in line ? () => setAt(line.next) : undefined}
    />
  );
}

export function TwoPeople() {
  const lines = [
    { name: "Pomelo", art: "kitty", side: "left", text: "Did you eat my cake?" },
    { name: "Jaew", art: "duck", side: "right", text: "Which cake?" },
    { name: "Pomelo", art: "kitty", side: "left", text: "The one on your nose." },
  ] as const;
  const [at, setAt] = useState(0);
  const line = lines[at]!;
  return <DialogueBox className="mx-auto max-w-2xl" name={line.name} art={<Art name={line.art} />} side={line.side} text={line.text} onNext={() => setAt((at + 1) % lines.length)} />;
}

export function InThai() {
  const lines = ["เจี๊ยบ! วันนี้ลมแรงจัง หมวกของน้ำฝนปลิวไปไหนแล้วก็ไม่รู้", "ช่วยกันหาหน่อยได้ไหม น่าจะอยู่แถวต้นมะม่วงนี่แหละ"];
  const [at, setAt] = useState(0);
  return <DialogueBox className="mx-auto max-w-2xl" name="ลูกเจี๊ยบ" art={<Art name="chick" />} text={lines[at]!} nextLabel="ต่อไป" skipLabel="ข้าม" voice="chirp" onNext={() => setAt((at + 1) % lines.length)} />;
}

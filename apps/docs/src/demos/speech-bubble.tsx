"use client";
import { Avatar, Button, SpeechBubble } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const tips = ["Hi! I am Jiab.", "Press anything on this page. Nothing can break.", "Tired? I know a good place for noodles.", "That was all. See you soon!"];

export function Basic() {
  const [tip, setTip] = useState(0);
  return (
    <>
      <SpeechBubble art={<Art name="chick" />}>{tips[tip]}</SpeechBubble>
      <Button size="sm" variant="quiet" className="w-fit" onClick={() => setTip((tip + 1) % tips.length)}>Tell me more</Button>
    </>
  );
}

export function Sides() {
  return (
    <>
      <SpeechBubble side="left" art={<Art name="otter" />}>I stand on the left.</SpeechBubble>
      <SpeechBubble side="right" art={<Art name="gecko" />}>And I on the right.</SpeechBubble>
      <SpeechBubble side="below" art={<Art name="duck" />}>I am down here.</SpeechBubble>
    </>
  );
}

export function Chat() {
  return (
    <div className="grid max-w-md gap-4">
      <SpeechBubble from="Mali" art={<Avatar color="#86c7ed"><Art name="elephant" /></Avatar>}>Who brings the cake?</SpeechBubble>
      <SpeechBubble side="right" tone="main" className="justify-self-end">Me! It is mango.</SpeechBubble>
      <SpeechBubble from="Nak" typing="Nak is typing" art={<Avatar color="#f9bd85"><Art name="otter" /></Avatar>} />
    </div>
  );
}

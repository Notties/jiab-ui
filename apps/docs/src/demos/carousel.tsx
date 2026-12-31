"use client";
import { Button, Card, CardArt, CardText, CardTitle, Carousel } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const days = [
  { art: "otter", color: "rare", title: "Otter Bay", text: "Swim out to the rocks before breakfast." },
  { art: "elephant", color: "common", title: "Elephant Hill", text: "The best view, and a long way up." },
  { art: "duck", color: "coin", title: "Duck Pond", text: "Bring bread. They remember faces." },
  { art: "gecko", color: "go", title: "Gecko House", text: "Quiet by day, very loud at night." },
] as const;

export function Basic() {
  return (
    <Carousel label="Places on the island">
      {days.map((d) => (
        <Card key={d.title}>
          <CardArt color={d.color}><Art name={d.art} /></CardArt>
          <CardTitle>{d.title}</CardTitle>
          <CardText>{d.text}</CardText>
        </Card>
      ))}
    </Carousel>
  );
}

const fruits = ["mango", "coconut", "banana", "mangosteen", "chili", "butterfly-pea"] as const;
const papers = ["bg-wrap-sunny", "bg-wrap-mint", "bg-wrap-sky", "bg-wrap-grape", "bg-wrap-rose", "bg-wrap-orange"];

export function Peek() {
  return (
    <Carousel peek loop label="Fruit of the week">
      {fruits.map((name, i) => <div key={name} className={`grid h-48 place-items-center raised pattern-dots rounded-[1.625rem] ${papers[i]}`}><Art name={name} className="w-28" /></div>)}
    </Carousel>
  );
}

const steps = ["Make a room", "Send the code", "Wrap a gift"];

export function Steps() {
  const [step, setStep] = useState(0);
  return (
    <>
      <Carousel label="How it works" index={step} onIndexChange={setStep}>
        {steps.map((text, i) => (
          <div key={text} className="grid min-h-36 content-center justify-items-center gap-1 raised surface-paper rounded-[1.625rem] p-5 text-center">
            <b className="text-5xl text-accent">{i + 1}</b>
            <p className="text-title font-bold">{text}</p>
          </div>
        ))}
      </Carousel>
      <Button fullWidth onClick={() => setStep(step === 2 ? 0 : step + 1)}>{step === 2 ? "Read it again" : "Next"}</Button>
    </>
  );
}

const photos = Array.from({ length: 12 }, (_, i) => i + 1);

export function Many() {
  return (
    <Carousel label="Photos of the party" defaultIndex={4}>
      {photos.map((n) => <div key={n} className="grid h-40 place-items-center raised surface-sky rounded-[1.625rem] text-5xl font-bold">{n}</div>)}
    </Carousel>
  );
}

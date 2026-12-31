"use client";
import { Checkbox, OptionGroup } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  return <Checkbox label="Remind me the day before" hint="One message, at noon" defaultChecked />;
}

const things = [
  { name: "Snacks", art: "coconut" },
  { name: "Candles", art: "cake" },
  { name: "Music", art: "headphones" },
] as const;

export function Group() {
  const [bring, setBring] = useState<string[]>(["Snacks"]);
  const change = (name: string, on: boolean) => setBring(on ? [...bring, name] : bring.filter((b) => b !== name));
  return (
    <OptionGroup label="What should we bring?" hint={`${bring.length} of 3 picked`}>
      {things.map((t) => (
        <Checkbox key={t.name} label={t.name} art={<Art name={t.art} />} checked={bring.includes(t.name)} onCheckedChange={(on) => change(t.name, on)} />
      ))}
      <Checkbox label="Fireworks (Nak said no)" disabled />
    </OptionGroup>
  );
}

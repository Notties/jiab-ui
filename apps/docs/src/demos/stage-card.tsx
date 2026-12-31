"use client";
import { Button, StageCard } from "@jiab-ui/react";
import { useState } from "react";
import { Art } from "@/components/art";

const mali = { name: "Mali", color: "#86c7ed", art: <Art name="elephant" /> };

const tokto = { name: "Tokto", color: "#f8d179", art: <Art name="gecko" /> };

export function Basic() {
  const [step, setStep] = useState(0);
  return (
    <>
      <StageCard
        className="max-w-[390px]"
        drawer={mali}
        shaking={step === 1}
        number={step >= 2 ? "05" : null}
        owner={step === 3 ? tokto : null}
        art={step >= 2 ? <Art name="gift-numbered" /> : <Art name="jar" />}
      />
      <Button size="sm" className="w-fit" onClick={() => setStep((step + 1) % 4)}>{["Shake the jar", "Take one out", "Whose is it?", "Start over"][step]}</Button>
    </>
  );
}

"use client";
import { Rating } from "@jiab-ui/react";
import { HeartColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";

const words = ["Not for me", "Fine", "Good", "Very good", "The best ever"];

export function Basic() {
  const [stars, setStars] = useState(0);
  return <Rating label="How was the party?" value={stars} onValueChange={setStars} words={words} success={stars === 5 && "Thank you! See you next year."} />;
}

export function ReadOnly() {
  return (
    <>
      <Rating readOnly size="sm" label="Mango" value={4.6} words={["1", "2", "3", "4.0", "4.6"]} />
      <Rating readOnly label="Coconut" value={3.5} />
    </>
  );
}

export function AnotherPicture() {
  return <Rating label="How much do you like it?" icon={<HeartColorIcon />} size="lg" max={3} defaultValue={2} />;
}

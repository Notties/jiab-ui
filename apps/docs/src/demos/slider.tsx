"use client";
import { MuteIcon, Slider, SoundIcon } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [budget, setBudget] = useState(300);
  return <Slider label="Gift budget" min={100} max={1000} step={50} value={budget} onValueChange={setBudget} format={(n) => `${n} baht`} showRange />;
}

export function WithIcons() {
  return <Slider label="Music" step={5} defaultValue={60} start={<MuteIcon />} end={<SoundIcon />} />;
}

export function WithButtons() {
  const [seats, setSeats] = useState(24);
  return <Slider label="Seats" min={2} max={100} value={seats} onValueChange={setSeats} buttons lessLabel="One seat less" moreLabel="One seat more" />;
}

"use client";
import { Button, Countdown } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  return <Countdown to="2027-12-31T17:00:00Z" label="Until 2028 begins in Bangkok" />;
}

export function Soon() {
  const [to, setTo] = useState<number | null>(null);
  return (
    <>
      <Countdown key={to} to={to ?? 0} units={["minute", "second"]} tone="main" label="The draw starts in">
        <p className="text-5xl font-bold">{to ? "Here we go!" : "Ready?"}</p>
      </Countdown>
      <Button size="sm" variant="quiet" className="justify-self-center" onClick={() => setTo(Date.now() + 10_000)}>Ten seconds, please</Button>
    </>
  );
}

export function InThai() {
  return <Countdown to="2028-04-12T17:00:00Z" units={["day", "hour", "minute"]} locale="th-TH" label="อีกกี่วันถึงสงกรานต์" />;
}

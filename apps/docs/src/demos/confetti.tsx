"use client";
import { Button, Confetti } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [won, setWon] = useState(0);
  return (
    <div className="relative grid h-64 w-full place-items-center overflow-hidden rounded-3xl bg-panel-soft">
      {won > 0 && <Confetti key={won} pieces={40} />}
      <Button sound="reward" onClick={() => setWon(won + 1)}>Open the big prize</Button>
    </div>
  );
}

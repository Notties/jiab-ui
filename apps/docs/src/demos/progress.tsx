"use client";
import { Button, Progress } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [gifts, setGifts] = useState(3);
  return (
    <>
      <Progress label="Gifts wrapped" value={gifts} max={5} valueText={`${gifts} of 5`} />
      <Button size="sm" variant="quiet" className="w-fit" onClick={() => setGifts(gifts === 5 ? 0 : gifts + 1)}>{gifts === 5 ? "Start over" : "Wrap one more"}</Button>
    </>
  );
}

export function Unknown() {
  return <Progress label="Looking for a driver" value={null} waitingText="Still looking" />;
}

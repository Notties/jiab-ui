"use client";
import { Button, StampCard } from "@jiab-ui/react";
import { StarColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  const [stamps, setStamps] = useState(6);
  return (
    <>
      <StampCard
        className="max-w-md"
        title="Mango House"
        stamps={stamps}
        reward={<Art name="mango" />}
        note="A stamp for every box. The tenth box is on us."
        action={<Button variant="coin" sound="claim" onClick={() => setStamps(0)}>Take my free box</Button>}
      />
      {stamps < 10 && <Button size="sm" variant="quiet" sound={false} className="w-fit" onClick={() => setStamps(stamps + 1)}>Buy a box</Button>}
    </>
  );
}

export function Short() {
  return <StampCard className="max-w-xs" title="Stars of the week" stamps={3} max={6} columns={3} stamp={<StarColorIcon look="plain" />} reward={<Art name="cup" />} />;
}

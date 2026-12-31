"use client";
import { Button, ResultCard } from "@jiab-ui/react";
import { ClockColorIcon, CoinColorIcon, MangoColorIcon } from "@jiab-ui/react/icons";
import { useState } from "react";
import { Art } from "@/components/art";

export function Basic() {
  const [round, setRound] = useState(1);
  return (
    <ResultCard
      key={round}
      className="mx-auto mt-9"
      as="h3"
      title="You did it!"
      stars={3}
      art={<Art name="chick" />}
      score={12480}
      badge="New record"
      facts={[
        { label: "Time", value: "1:24", icon: <ClockColorIcon /> },
        { label: "Mangoes", value: 18, icon: <MangoColorIcon /> },
        { label: "Coins", value: 240, icon: <CoinColorIcon /> },
      ]}
      actions={
        <>
          <Button variant="quiet" onClick={() => setRound(round + 1)}>Again</Button>
          <Button>Next round</Button>
        </>
      }
    />
  );
}

export function Almost() {
  return (
    <ResultCard className="mx-auto mt-9" as="h3" title="So close" stars={1} score={3150} actions={<Button>Try again</Button>}>
      Two more stars if you find all the mangoes.
    </ResultCard>
  );
}

export function Lost() {
  return (
    <ResultCard className="mx-auto mt-9" as="h3" title="The rain was faster" stars={0} art={<Art name="duck-blink" />} actions={<Button>Try again</Button>}>
      Jaew says: look under the big leaf first.
    </ResultCard>
  );
}

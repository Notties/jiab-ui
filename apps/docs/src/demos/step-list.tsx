"use client";
import { Button, StepList } from "@jiab-ui/react";
import { useState } from "react";

const steps = [{ title: "Everybody is in" }, { title: "Gift chain", note: "Gift 2 of 6" }, { title: "Two big prizes" }];

export function Basic() {
  const [now, setNow] = useState(1);
  return (
    <>
      <StepList
        label="Tonight"
        className="w-full max-w-[390px]"
        steps={steps.map((step, i) => ({ ...step, state: i < now ? "done" : i === now ? "now" : "todo" }))}
      />
      <Button size="sm" variant="quiet" className="w-fit" onClick={() => setNow((now + 1) % 4)}>{now === 3 ? "Start over" : "Next step"}</Button>
    </>
  );
}

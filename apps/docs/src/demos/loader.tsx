"use client";
import { Button, Loader } from "@jiab-ui/react";
import { useEffect, useState } from "react";

export function Basic() {
  return <Loader label="Looking for your friends" />;
}

export function Sizes() {
  return (
    <>
      <Loader size="sm" label="Loading" labelHidden />
      <Loader size="md" label="Loading" labelHidden spots="pink" />
      <Loader size="lg" label="Loading" labelHidden spots="green" />
    </>
  );
}

export function Hatched() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setDone(true), 3600);
    return () => clearTimeout(timer);
  }, [done]);
  return (
    <>
      <Loader size="lg" label="Getting your room ready" done={done} doneLabel="Your room is ready" />
      <Button size="sm" variant="quiet" disabled={!done} focusableWhenDisabled onClick={() => setDone(false)}>Once more</Button>
    </>
  );
}

"use client";
import { Button, CodeInput } from "@jiab-ui/react";
import { useState } from "react";

export function Basic() {
  const [code, setCode] = useState("NAK2");
  const found = code === "NAK227";
  return (
    <>
      <CodeInput
        label="Room code"
        value={code}
        onValueChange={setCode}
        hint="6 letters or numbers, from your host."
        success={found && "Found it: Nak's party, 6 friends inside."}
        error={!found && code.length === 6 && "No room with that code. Check it with your host."}
      />
      <Button size="sm" variant="quiet" className="w-fit" onClick={() => setCode("NAK227")}>Fill it in</Button>
    </>
  );
}

export function Short() {
  return <CodeInput label="Pick up number" length={4} groupAfter={0} inputMode="numeric" />;
}
